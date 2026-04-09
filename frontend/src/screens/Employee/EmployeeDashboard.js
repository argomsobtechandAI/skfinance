import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { getAssignedLoans, verifyLoan } from '../../api/admin_employee';

export default function EmployeeDashboard({ navigation }) {
  const [loans, setLoans] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLoans = async () => {
    try {
      setRefreshing(true);
      const data = await getAssignedLoans();
      setLoans(data.loans || []);
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleVerify = async (loanId, status) => {
    try {
      await verifyLoan(loanId, status);
      Alert.alert("Success", `Loan ${status}`);
      fetchLoans();
    } catch (error) {
      Alert.alert("Error", "Action failed");
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.loanId}>#{item.id}</Text>
        <Text style={[styles.status, { color: getStatusColor(item.status) }]}>{item.status}</Text>
      </View>
      <Text style={styles.text}>Customer: {item.customer_name || 'N/A'}</Text>
      <Text style={styles.text}>Amount: ₹{item.loan_amount}</Text>
      <Text style={styles.text}>Type: {item.loan_type}</Text>

      {item.status === 'PENDING' && (
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.btn, styles.rejectBtn]} 
            onPress={() => handleVerify(item.id, 'REJECTED')}
          >
            <Text style={styles.btnText}>REJECT</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.btn, styles.approveBtn]} 
            onPress={() => handleVerify(item.id, 'APPROVED')}
          >
            <Text style={styles.btnText}>APPROVE</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return COLORS.warning;
      case 'APPROVED': return COLORS.success;
      case 'REJECTED': return COLORS.error;
      default: return COLORS.gray;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>EMPLOYEE DASHBOARD</Text>
      <FlatList 
        data={loans}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchLoans} />}
        ListEmptyComponent={<Text style={styles.empty}>No assigned loans found.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  header: { color: COLORS.white, fontSize: 20, fontFamily: 'Poppins-Bold', marginBottom: 16 },
  card: { backgroundColor: COLORS.card, padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  loanId: { color: COLORS.gray, fontFamily: 'Poppins-Medium' },
  status: { fontFamily: 'Poppins-Bold' },
  text: { color: COLORS.white, fontFamily: 'Poppins-Regular', marginBottom: 4 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  rejectBtn: { backgroundColor: COLORS.error },
  approveBtn: { backgroundColor: COLORS.success },
  btnText: { color: COLORS.white, fontFamily: 'Poppins-SemiBold' },
  empty: { color: COLORS.gray, textAlign: 'center', marginTop: 40 }
});
