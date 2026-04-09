import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import COLORS from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NewLeads({ navigation }) {
  const loanProtocols = [
    {
      id: 1,
      title: 'INSTANT LOAN',
      subtitle: 'PRE-APPROVED DIGITAL CREDIT',
      icon: require('../assets/thunder.png'),
      color: COLORS.primary,
      bgColor: '#EEF2FF',
    },
    {
      id: 2,
      title: 'PERSONAL LOAN',
      subtitle: 'FLEXIBLE UNSECURED LOAN',
      icon: require('../assets/Customer/wallet.png'),
      color: '#FACC15',
      bgColor: '#FEFCE8',
    },
    {
      id: 3,
      title: 'CAR LOAN',
      subtitle: 'NEW/USED CAR FINANCING',
      icon: require('../assets/car.png'),
      color: '#10B981',
      bgColor: '#F0FDF4',
    },
    {
      id: 4,
      title: 'BIKE LOAN',
      subtitle: 'FAST-TRACK BIKE FINANCE',
      icon: require('../assets/bike.png'),
      color: '#8B5CF6',
      bgColor: '#F5F3FF',
    },
    {
      id: 5,
      title: 'CV LOAN',
      subtitle: 'COMMERCIAL VEHICLE FUNDING',
      icon: require('../assets/van.png'),
      color: '#EF4444',
      bgColor: '#FEF2F2',
    },
  ];

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.protocolTitle}>LOAN TYPE</Text>
      <Text style={styles.protocolSub}>CHOOSE LOAN VARIANT FOR THE CUSTOMER</Text>
    </View>
  );

  const renderProtocolItem = ({ item }) => (
    <TouchableOpacity
      style={styles.protocolCard}
      onPress={() => navigation.navigate('CreateLoan', {
        loanType: item.title,
        loanColor: item.color
      })}
    >
      <View style={[styles.iconBox, { backgroundColor: item.bgColor }]}>
        <Image
          source={item.icon}
          style={[styles.protocolIcon, { tintColor: item.color }]}
        />
      </View>

      <View style={styles.contentBox}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemSub}>{item.subtitle}</Text>
      </View>

      <Image
        source={require("../assets/next.png")}
        style={styles.nextIcon}
      />
    </TouchableOpacity>
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* DARK HEADER */}
        <View style={styles.darkHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Image source={require('../assets/back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>FIELD ENTRY</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <FlatList
            data={loanProtocols}
            renderItem={renderProtocolItem}
            keyExtractor={(item) => item.id.toString()}
            ListHeaderComponent={renderHeader}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  darkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { width: 20, height: 20, tintColor: '#FFF' },
  headerTitle: { color: '#FFF', fontSize: 16, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  whiteCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: 10
  },
  listContent: { paddingHorizontal: 25, paddingBottom: 40 },
  headerContainer: { marginTop: 30, marginBottom: 20 },
  protocolTitle: { color: '#0F172A', fontSize: 22, fontFamily: 'Poppins-Bold', letterSpacing: 0.5 },
  protocolSub: { color: '#64748B', fontSize: 13, fontFamily: 'Poppins-Medium', marginTop: 4 },
  protocolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 25,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center'
  },
  protocolIcon: { width: 24, height: 24 },
  contentBox: { flex: 1, marginLeft: 15 },
  itemTitle: { color: '#1E293B', fontSize: 15, fontFamily: 'Poppins-Bold' },
  itemSub: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Medium', marginTop: 2 },
  nextIcon: { width: 14, height: 14, tintColor: '#CBD5E1' },
});