import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';
import { FONTS } from '../constants/fonts';
import { getNotifications } from '../api/loan';

const { width } = Dimensions.get('window');

export default function Notification({ navigation }) {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchNotifications(1);
  }, []);

  const fetchNotifications = async (pageNum = 1) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await getNotifications(pageNum);
      const newNotifs = res.notifications || [];

      if (pageNum === 1) {
        setNotifications(newNotifs);
      } else {
        setNotifications(prev => [...prev, ...newNotifs]);
      }

      setHasMore(newNotifs.length > 0);
      setPage(pageNum);
    } catch (e) {
      console.log('Fetch notifications error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications(1);
  };

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      fetchNotifications(page + 1);
    }
  };

  const filterButtons = ['ALL', 'LOAN', 'RENEWAL', 'SYSTEM'];

  const filteredNotifications =
    activeFilter === 'ALL'
      ? notifications
      : notifications.filter(item => item.type === activeFilter);

  const getIconSource = (type) => {
    switch (type) {
      case 'LOAN': return require('../assets/clipboard.png');
      case 'SYSTEM': return require('../assets/security.png');
      default: return require('../assets/document.png');
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'LOAN': return '#3B82F6';
      case 'SYSTEM': return '#F59E0B';
      default: return '#64748B';
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000 / 60); // minutes

    if (diff < 1) return 'JUST NOW';
    if (diff < 60) return `${diff} MINS AGO`;
    if (diff < 1440) return `${Math.floor(diff / 60)} HOURS AGO`;
    return date.toLocaleDateString();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      <View style={styles.topSection}>
        <SafeAreaView edges={['top']}>
          <View style={styles.systemStatusBar}>
            <View style={styles.systemStatusLeft}>
              <View style={styles.shieldPulseWrap}>
                <Image source={require('../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • SIGNAL HUB</Text>
            </View>
            <Text style={styles.identityCode}>STATUS: ACTIVE</Text>
          </View>

          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Image source={require('../assets/back.png')} style={styles.backIcon} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>NOTIFICATIONS</Text>
            </View>
            <TouchableOpacity onPress={onRefresh}>
              <Text style={styles.markReadText}>REFRESH</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      <View style={styles.whiteCard}>
        <View style={styles.cardHandle} />

        <View style={styles.filterWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {filterButtons.map(filter => (
              <TouchableOpacity
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterTab, activeFilter === filter && styles.filterTabActive]}
              >
                <Text style={[styles.filterTabText, activeFilter === filter && styles.filterTabTextActive]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {loading && !refreshing ? (
            <ActivityIndicator color={COLORS.primary} size="large" style={{ marginTop: 50 }} />
          ) : filteredNotifications.length > 0 ? (
            filteredNotifications.map(notification => (
              <TouchableOpacity key={notification.id} style={styles.notificationCard} activeOpacity={0.7}>
                <View style={[styles.iconBox, { backgroundColor: getIconColor(notification.type) + '11' }]}>
                  <Image
                    source={getIconSource(notification.type)}
                    style={[styles.icon, { tintColor: getIconColor(notification.type) }]}
                  />
                </View>

                <View style={styles.textSide}>
                  <View style={styles.titleLine}>
                    <Text style={styles.notifTitle}>{notification.title}</Text>
                    <Text style={styles.notifTime}>{formatTime(notification.created_at)}</Text>
                  </View>
                  <Text style={styles.notifDesc}>{notification.message}</Text>

                  <View style={styles.cardFooter}>
                    <View style={styles.actionPill}>
                      <Text style={styles.actionText}>VIEW PROTOCOL</Text>
                      <Text style={styles.actionArrow}>→</Text>
                    </View>
                    {!notification.is_read && <View style={styles.unreadIndicator} />}
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Image source={require('../assets/security.png')} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>NO SIGNALS IN THIS CLUSTER</Text>
            </View>
          )}

          {hasMore && notifications.length > 0 && (
            <TouchableOpacity
              style={styles.loadMoreBtn}
              onPress={loadMore}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <ActivityIndicator color="#3B82F6" size="small" />
              ) : (
                <Text style={styles.loadMoreText}>DECRYPT MORE SIGNALS</Text>
              )}
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B1E',
  },
  topSection: {
    backgroundColor: '#070B1E',
    paddingBottom: 25,
  },
  systemStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  systemStatusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shieldPulseWrap: {
    padding: 2,
  },
  systemIcon: {
    width: 12,
    height: 12,
    tintColor: '#3B82F6',
  },
  systemBrandText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 0.8,
  },
  identityCode: {
    color: '#64748B',
    fontSize: 9,
    fontFamily: FONTS.bold,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 5,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    width: 18,
    height: 18,
    tintColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  markReadText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: '#3B82F6',
    letterSpacing: 1,
  },
  whiteCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    paddingTop: 15,
  },
  cardHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  filterWrapper: {
    marginBottom: 20,
  },
  filterScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  filterTab: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  filterTabActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  filterTabText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  icon: {
    width: 20,
    height: 20,
  },
  textSide: {
    flex: 1,
  },
  titleLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  notifTitle: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: '#0F172A',
    flex: 1,
    paddingRight: 10,
  },
  notifTime: {
    fontSize: 9,
    fontFamily: FONTS.bold,
    color: '#94A3B8',
  },
  notifDesc: {
    fontSize: 11,
    fontFamily: FONTS.medium,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 15,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: '#3B82F6',
    letterSpacing: 0.8,
  },
  actionArrow: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: 'bold',
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    borderWidth: 1.5,
    borderColor: '#DBEAFE',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    opacity: 0.1,
    tintColor: '#64748B',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: '#94A3B8',
    letterSpacing: 2,
  },
  loadMoreBtn: {
    paddingVertical: 15,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  loadMoreText: {
    color: '#3B82F6',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 2,
  },
});


