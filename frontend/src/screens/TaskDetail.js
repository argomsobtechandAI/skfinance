import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';

export default function TaskDetail({ navigation, route }) {
  const {
    taskType = 'COLLECTION',
    userName = 'ARJUN MEHRA',
    time = '10:30 AM',
    taskColor = '#FACC15',
  } = route?.params || {};

  const [sessionOutcome, setSessionOutcome] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleCommit = () => {


    setIsSubmitting(true);
    setTimeout(() => {
      setIsCompleted(true);
      setIsSubmitting(false);
      setTimeout(() => navigation.goBack(), 1500);
    }, 2000);
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Image source={require('../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>{taskType}</Text>
              <View style={styles.userRow}>
                <Text style={styles.userName}>• {userName}</Text>
                <Text style={styles.time}> • {time}</Text>
              </View>
            </View>

            <View style={{ width: 24 }} />
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={styles.sectionTitle}>OPERATIONAL NODES</Text>

            {/* Top Nodes */}
            <View style={styles.row}>
              <Node
                title="LOCATION NODE"
                icon={require('../assets/location.png')}
                value="KOTHRUD, PUNE"
              />
              <Node
                title="ASSIGNMENT NODE"
                icon={require('../assets/security.png')}
                value="SYSTEM ADMIN"
              />
            </View>

            {/* Bottom Nodes */}
            <View style={styles.row}>
              <SmallNode icon={require('../assets/phone.png')} title="CALL NODE" />
              <SmallNode icon={require('../assets/camera.png')} title="SYNC PROOF" />
            </View>

            {/* Session Summary */}
            <Text style={[styles.sectionTitle, { marginTop: 10 }]}>
              OPERATIONAL SESSION SUMMARY
            </Text>

            <View style={styles.card}>
              <Text style={styles.hint}>Identify session outcomes...</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter session outcomes, observations, or notes..."
                placeholderTextColor={COLORS.gray}
                multiline
                value={sessionOutcome}
                onChangeText={setSessionOutcome}
              />

              <Text style={styles.counter}>{sessionOutcome.length}/500</Text>
            </View>

            {/* Commit Button */}
            <TouchableOpacity
              disabled={isSubmitting || isCompleted}
              onPress={handleCommit}
              style={[
                styles.commitBtn,
                {
                  backgroundColor: isCompleted ? '#10B981' : taskColor,
                  opacity: isSubmitting ? 0.7 : 1,
                },
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.commitText}>
                  {isCompleted ? '✓ PROTOCOL COMPLETED' : 'COMMIT PROTOCOL COMPLETION'}
                </Text>
              )}
            </TouchableOpacity>

          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

/* Reusable Components */

const Node = ({ title, icon, value }) => (
  <View style={styles.node}>
    <Text style={styles.nodeTitle}>{title}</Text>
    <View style={styles.nodeRow}>
      <Image source={icon} style={styles.nodeIcon} />
      <Text style={styles.nodeValue}>{value}</Text>
    </View>
  </View>
);

const SmallNode = ({ icon, title }) => (
  <TouchableOpacity style={styles.smallNode}>
    <Image source={icon} style={styles.smallIcon} />
    <Text style={styles.smallTitle}>{title}</Text>
  </TouchableOpacity>
);

/* Styles */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundAlt,
  },
  scroll: {
    flexGrow: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  backIcon: {
    width: 18,
    height: 18,
    tintColor: COLORS.white,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontFamily: 'Poppins-SemiBold',
  },
  userRow: {
    flexDirection: 'row',
  },
  userName: {
    color: COLORS.white,
    fontFamily: 'Poppins-SemiBold',
  },
  time: {
    color: COLORS.gray,
        fontFamily: 'Poppins-Regular',

  },

  content: {
    padding: 16,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },

  node: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 0.6,
    borderColor: COLORS.border,
  },
  nodeTitle: {
    color: COLORS.darkText,
    fontSize: 12,
    marginBottom: 8,
    fontFamily: 'Poppins-SemiBold',
  },
  nodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nodeIcon: {
    width: 20,
    height: 20,
    tintColor: COLORS.primary,
  },
  nodeValue: {
    color: COLORS.darkText,
    fontFamily: 'Poppins-SemiBold',
  },

  smallNode: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 0.6,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  smallIcon: {
    width: 24,
    height: 24,
    tintColor: COLORS.primary,
  },
  smallTitle: {
    color: COLORS.darkText,
    fontFamily: 'Poppins-SemiBold',
  },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 0.6,
    borderColor: COLORS.border,
  },
  hint: {
    color: COLORS.gray,
        fontFamily: 'Poppins-Regular',
    marginBottom: 12,
  },
  input: {
    minHeight: 100,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.white,
    textAlignVertical: 'top',
            fontFamily: 'Poppins-Regular',

  },
  counter: {
    color: COLORS.gray,
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
            fontFamily: 'Poppins-Regular',

  },

  commitBtn: {
    marginTop: 30,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  commitText: {
    color: COLORS.white,
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 1,
  },
});
