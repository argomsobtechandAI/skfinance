import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StatusBar,
  StyleSheet,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import COLORS from '../../constants/colors';

export default function TaskScreen() {
  const navigation = useNavigation();

  const tasks = [
    { id: 1, name: 'ARJUN MEHRA', time: '10:30 AM', type: 'COLLECTION', location: 'KOTHRUD, PUNE', status: 'PENDING', completed: false },
    { id: 2, name: 'DEEPIKA ARORA', time: '10:30 AM', type: 'ONBOARDING', location: 'MAGARPATTA, PUNE', status: 'PENDING', completed: false },
    { id: 3, name: 'DIMPLE SHARMA', time: '10:30 AM', type: 'INSPECTION', location: 'MAGARPATTA, PUNE', status: 'COMPLETED', completed: true },
    { id: 4, name: 'RAJESH KUMAR', time: '11:45 AM', type: 'VERIFICATION', location: 'HINJEWADI, PUNE', status: 'PENDING', completed: false },
  ];

  const openCount = tasks.filter(task => !task.completed).length;
  const completedCount = tasks.filter(task => task.completed).length;

  const handleTaskPress = (task) => {
    navigation.navigate('TaskDetail', {
      taskType: task.type,
      userName: task.name,
      time: task.time,
      taskColor: task.completed ? '#10B981' : '#FACC15',
      taskId: `TASK-${task.id}`,
      location: task.location,
      status: task.status,
      isCompleted: task.completed
    });
  };

  const renderTaskItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handleTaskPress(item)}
      style={styles.taskCard}
    >
      <View style={styles.cardLeft}>
        <View style={[styles.timeIconBg, { backgroundColor: item.completed ? '#F1F5F9' : '#EEF2FF' }]}>
          <Image source={require("../../assets/clock.png")} style={[styles.timeIcon, { tintColor: item.completed ? '#94A3B8' : COLORS.primary }]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.taskName, item.completed && styles.taskNameCompleted]}>{item.name}</Text>
          <Text style={styles.taskType}>{item.time} • {item.type}</Text>
        </View>
      </View>

      <View style={[styles.statusBadge, { backgroundColor: item.completed ? '#F0FDF4' : '#FFFBEB' }]}>
        <Text style={[styles.statusText, { color: item.completed ? '#10B981' : '#D97706' }]}>{item.status}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* DARK HEADER */}
        <View style={styles.darkHeader}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>TASK PROTOCOL</Text>
              <Text style={styles.headerSub}>FIELD NODE OPERATIONS</Text>
            </View>
            <View style={styles.syncBadge}>
              <Text style={styles.syncText}>SYNC: ONLINE</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>OPEN NODES</Text>
              <Text style={styles.statValue}>{openCount}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>COMPLETED</Text>
              <Text style={styles.statValue}>{completedCount}</Text>
            </View>
          </View>
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <Text style={styles.sectionTitle}>ACTIVE DEPLOYMENTS</Text>
          <FlatList
            data={tasks}
            renderItem={renderTaskItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  darkHeader: { paddingHorizontal: 25, paddingBottom: 25 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 15 },
  headerTitle: { color: '#FFF', fontSize: 18, fontFamily: 'Poppins-Bold' },
  headerSub: { color: COLORS.primary, fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1.5 },
  syncBadge: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  syncText: { color: '#FFF', fontSize: 8, fontFamily: 'Poppins-Bold' },
  statsRow: { flexDirection: 'row', backgroundColor: '#1E293B', padding: 20, borderRadius: 24, marginTop: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statBox: { flex: 1, alignItems: 'center' },
  statLabel: { color: '#94A3B8', fontSize: 9, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  statValue: { color: COLORS.primary, fontSize: 24, fontFamily: 'Poppins-Bold', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.1)', height: '100%' },
  whiteCard: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, paddingHorizontal: 25, paddingTop: 30 },
  sectionTitle: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Bold', letterSpacing: 1.5, marginBottom: 20 },
  taskCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC', padding: 18, borderRadius: 24, marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9' },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 15, flex: 1 },
  timeIconBg: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  timeIcon: { width: 18, height: 18 },
  taskName: { color: COLORS.darkText, fontSize: 15, fontFamily: 'Poppins-Bold' },
  taskNameCompleted: { textDecorationLine: 'line-through', color: '#94A3B8' },
  taskType: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Medium', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 9, fontFamily: 'Poppins-Bold' },
});