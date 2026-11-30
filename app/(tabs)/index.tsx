import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/useTheme';
import { DAYS_OF_WEEK } from '@/types/bell';

const QUICK_BELLS = [
  { id: 3, title: 'Masuk Kelas', icon: 'enter-outline' },
  { id: 6, title: 'Pergantian Pelajaran', icon: 'swap-horizontal-outline' },
  { id: 7, title: 'Istirahat', icon: 'cafe-outline' },
  { id: 9, title: 'Masuk Setelah Istirahat', icon: 'notifications-outline' },
  { id: 32, title: 'Sholat Dzuhur', icon: 'moon-outline' },
  { id: 14, title: 'Pulang', icon: 'home-outline' },
] as const;

export default function DashboardScreen() {
  const { colors } = useTheme();
  const {
    mode,
    status,
    connectedTargetName,
    busy,
    lastError,
    schedule,
    logs,
    syncTimeToDevice,
    playMp3OnDevice,
    stopMp3OnDevice,
    clearError,
  } = useAppStore();

  const [now, setNow] = useState(new Date());
  const [playingQuickId, setPlayingQuickId] = useState<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const todayName = DAYS_OF_WEEK[now.getDay()];
  const todaySlots = schedule[todayName].filter((s) => s.enabled);

  const statusColor =
    status === 'connected'
      ? colors.success
      : status === 'connecting'
      ? colors.warning
      : status === 'error'
      ? colors.danger
      : colors.textMuted;

  const statusLabel =
    status === 'connected'
      ? `Terhubung (${connectedTargetName || mode.toUpperCase()})`
      : status === 'connecting'
      ? 'Menghubungkan...'
      : status === 'error'
      ? 'Koneksi Gagal'
      : 'Belum Terhubung';

  const handleSyncTime = async () => {
    const ok = await syncTimeToDevice(new Date(), false);
    if (ok) {
      Alert.alert('Berhasil', 'Jam & tanggal perangkat berhasil disinkronkan.');
    }
  };

  const handleToggleQuickBell = async (id: number) => {
    if (playingQuickId === id) {
      setPlayingQuickId(null);
      await stopMp3OnDevice();
    } else {
      setPlayingQuickId(id);
      await playMp3OnDevice(id);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Baris Compact 2 Kolom: Status Perangkat & Jam */}
      <View style={styles.topRow}>
        {/* Kolom 1: Status Perangkat */}
        <View
          style={[
            styles.compactCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
              <View style={[styles.dot, { backgroundColor: statusColor }]} />
              <Text style={[styles.compactTitle, { color: colors.text }]}>
                Perangkat
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
              <Ionicons
                name={mode === 'bluetooth' ? 'bluetooth' : 'wifi'}
                size={12}
                color={colors.primary}
              />
              <Text style={[styles.badgeText, { color: colors.text }]}>
                {mode === 'bluetooth' ? 'BT' : 'Wi-Fi'}
              </Text>
            </View>
          </View>

          <Text
            style={[styles.compactStatus, { color: statusColor }]}
            numberOfLines={1}
          >
            {statusLabel}
          </Text>

          <Pressable
            onPress={() => router.push('/(tabs)/settings')}
            style={[styles.compactBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons
              name={status === 'connected' ? 'swap-horizontal' : 'link'}
              size={14}
              color={colors.primaryText}
            />
            <Text style={[styles.compactBtnText, { color: colors.primaryText }]}>
              {status === 'connected' ? 'Kelola' : 'Hubungkan'}
            </Text>
          </Pressable>
        </View>

        {/* Kolom 2: Jam & Sinkronisasi */}
        <View
          style={[
            styles.compactCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.mutedLabel, { color: colors.textMuted }]}>
            {todayName.toUpperCase()}
          </Text>
          <Text style={[styles.clockText, { color: colors.text }]}>
            {now.toLocaleTimeString('id-ID', { hour12: false })}
          </Text>
          <Text style={[styles.dateText, { color: colors.textMuted }]} numberOfLines={1}>
            {now.toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </Text>

          <Pressable
            disabled={busy}
            onPress={handleSyncTime}
            style={[
              styles.compactBtn,
              {
                backgroundColor: colors.surfaceAlt,
                opacity: busy ? 0.6 : 1,
              },
            ]}
          >
            {busy ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="time-outline" size={14} color={colors.primary} />
            )}
            <Text style={[styles.compactBtnText, { color: colors.text }]}>
              Sinkronkan
            </Text>
          </Pressable>
        </View>
      </View>

      {lastError ? (
        <Pressable
          onPress={clearError}
          style={[styles.errorBanner, { backgroundColor: `${colors.danger}18` }]}
        >
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {lastError}
          </Text>
        </Pressable>
      ) : null}

      {/* Aksi Cepat Compact (Play/Stop Menyatu) */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.mutedLabel, { color: colors.textMuted }]}>
          AKSI CEPAT BEL
        </Text>
        <Text style={{ fontSize: 11, color: colors.textMuted }}>
          Ketuk untuk Putar / Stop
        </Text>
      </View>

      <View style={styles.quickGrid}>
        {QUICK_BELLS.map((item) => {
          const isPlaying = playingQuickId === item.id;
          return (
            <Pressable
              key={item.id}
              disabled={busy}
              onPress={() => handleToggleQuickBell(item.id)}
              style={({ pressed }) => [
                styles.quickCompactCard,
                {
                  backgroundColor: isPlaying
                    ? `${colors.danger}16`
                    : colors.surface,
                  borderColor: isPlaying ? colors.danger : colors.border,
                  borderBottomColor: isPlaying ? colors.danger : colors.primary,
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <View
                style={[
                  styles.quickIconCircle,
                  {
                    backgroundColor: isPlaying
                      ? colors.danger
                      : `${colors.primary}18`,
                  },
                ]}
              >
                <Ionicons
                  name={item.icon as never}
                  size={16}
                  color={isPlaying ? '#FFFFFF' : colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.quickCompactTitle, { color: colors.text }]}
                  numberOfLines={2}
                >
                  {item.title}
                </Text>
                <Text
                  style={[
                    styles.quickCompactSub,
                    { color: isPlaying ? colors.danger : colors.textMuted },
                  ]}
                >
                  {isPlaying ? 'Stop' : `#${item.id}`}
                </Text>
              </View>
              <Ionicons
                name={isPlaying ? 'stop-circle' : 'play-circle'}
                size={20}
                color={isPlaying ? colors.danger : colors.primary}
              />
            </Pressable>
          );
        })}
      </View>

      {/* Ringkasan Jadwal Hari Ini */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Jadwal {todayName} ({todaySlots.length} Aktif)
          </Text>
          <Pressable onPress={() => router.push('/(tabs)/schedule')}>
            <Text style={{ color: colors.primary, fontWeight: '600' }}>
              Lihat Semua
            </Text>
          </Pressable>
        </View>
        {todaySlots.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Tidak ada jadwal aktif untuk hari {todayName}.
          </Text>
        ) : (
          todaySlots.slice(0, 5).map((slot) => (
            <View
              key={slot.slot}
              style={[styles.slotRow, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.slotTime, { color: colors.primary }]}>
                {slot.time}
              </Text>
              <Text
                style={[styles.slotLabel, { color: colors.text }]}
                numberOfLines={1}
              >
                {slot.label || `Slot #${slot.slot}`}
              </Text>
              <Text style={[styles.slotMp3, { color: colors.textMuted }]}>
                MP3 #{slot.mp3}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Log Aktivitas Ringkas */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.text, marginBottom: 8 }]}>
          Log Komunikasi Terbaru
        </Text>
        {logs.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Belum ada aktivitas komunikasi.
          </Text>
        ) : (
          logs.slice(0, 5).map((log) => (
            <View key={log.id} style={styles.logRow}>
              <Ionicons
                name={log.ok ? 'checkmark-circle' : 'close-circle'}
                size={16}
                color={log.ok ? colors.success : colors.danger}
              />
              <Text style={[styles.logTime, { color: colors.textMuted }]}>
                {log.timestamp}
              </Text>
              <Text
                style={[styles.logMsg, { color: colors.text }]}
                numberOfLines={1}
              >
                {log.message}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  topRow: { flexDirection: 'row', gap: 10 },
  compactCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 6,
    justifyContent: 'space-between',
  },
  compactTitle: { fontSize: 13, fontWeight: '700' },
  compactStatus: { fontSize: 12.5, fontWeight: '600' },
  compactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 9,
    marginTop: 4,
  },
  compactBtnText: { fontSize: 12.5, fontWeight: '700' },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
  },
  errorText: { flex: 1, fontSize: 12.5 },
  mutedLabel: { fontSize: 10.5, fontWeight: '700', letterSpacing: 0.8 },
  clockText: { fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  dateText: { fontSize: 12 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickCompactCard: {
    width: '48.8%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingHorizontal: 10,
    paddingVertical: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  quickIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickCompactTitle: { fontSize: 12.5, fontWeight: '700', lineHeight: 16 },
  quickCompactSub: { fontSize: 10.5, fontWeight: '600', marginTop: 2 },
  emptyText: { fontSize: 13, fontStyle: 'italic' },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  slotTime: { fontSize: 15, fontWeight: '700', width: 52 },
  slotLabel: { flex: 1, fontSize: 14 },
  slotMp3: { fontSize: 12, fontWeight: '600' },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3 },
  logTime: { fontSize: 12, fontVariant: ['tabular-nums'] },
  logMsg: { flex: 1, fontSize: 13 },
});
