import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';
import { FONTS } from '../constants/fonts';
import { getMessages, sendMsg } from '../api/loan';

const { width } = Dimensions.get('window');

export default function Message({ navigation }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef();

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Polling every 5s
    return () => clearInterval(interval);
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await getMessages();
      setMessages(res.messages || []);
    } catch (e) {
      console.log('Fetch messages error', e);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const text = inputText;
    setInputText('');

    // Optimistic update
    const tempMsg = {
      id: Date.now(),
      message: text,
      sender_id: 'ME', // Temporary
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempMsg]);

    try {
      await sendMsg(text);
      fetchMessages();
    } catch (e) {
      console.log('Send message error', e);
    }
  };

  const quickReplies = [
    { id: 1, text: 'LOAN STATUS?', highlighted: false },
    { id: 2, text: 'DOCUMENT HELP', highlighted: true },
    { id: 3, text: 'TALK TO AGENT', highlighted: false },
  ];

  const handleQuickReply = (text) => {
    setInputText(text);
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      {/* DARK TOP SECTION */}
      <View style={styles.topSection}>
        <SafeAreaView edges={['top']}>
          <View style={styles.systemStatusBar}>
            <View style={styles.systemStatusLeft}>
              <View style={styles.shieldPulseWrap}>
                <Image source={require('../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • SECURE CHAT</Text>
            </View>
            <Text style={styles.identityCode}>GATEWAY: ASSISTANT</Text>
          </View>

          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>

            <View style={styles.assistantProfile}>
              <View style={styles.avatarWrap}>
                <Image source={require('../assets/security.png')} style={styles.avatarImg} />
                <View style={styles.onlineDot} />
              </View>
              <View>
                <Text style={styles.assistantName}>AI ADVISOR</Text>
                <Text style={styles.assistantStatus}>ALWAYS SYNCED</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.menuBtn}>
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* CHAT AREA (WHITE CARD) */}
      <View style={styles.whiteCardContainer}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesList}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {/* ENCRYPTION NOTICE */}
            <View style={styles.encryptionNotice}>
              <Image source={require('../assets/security.png')} style={styles.noticeIcon} />
              <Text style={styles.noticeText}>MESSAGES ARE END-TO-END ENCRYPTED UNDER SHREEJI PROTOCOL.</Text>
            </View>

            {messages.map((message) => {
              const isAdmin = message.sender_id === null || message.sender_id !== 'ME' && message.receiver_id === null;
              // Note: our API returns sender_id and receiver_id. If sender_id is some value and receiver_id is authenticated user, it's admin.
              // Logic: If I am the sender, it's ME. If I am the receiver, it's ADMIN.
              const isMe = message.sender_id === 'ME' || (typeof message.sender_id === 'number' && !message.receiver_id);
              // Simplest: if receiver_id is null, it was sent TO admin. If receiver_id is set, it was sent TO user.
              const received = message.receiver_id !== null && message.sender_id !== 'ME';

              return (
                <View
                  key={message.id}
                  style={[
                    styles.messageWrapper,
                    received ? styles.botWrapper : styles.userWrapper,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      received ? styles.botBubble : styles.userBubble,
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        received ? styles.botText : styles.userText,
                      ]}
                    >
                      {message.message}
                    </Text>
                    <Text style={[styles.timestamp, received ? styles.botTime : styles.userTime]}>
                      {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              )
            })}
          </ScrollView>

          {/* INPUT SECTION */}
          <View style={styles.inputSection}>
            {/* QUICK REPLIES */}
            <View style={styles.quickRepliesSection}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRepliesScroll}>
                {quickReplies.map((reply) => (
                  <TouchableOpacity
                    key={reply.id}
                    style={[styles.replyPill, reply.highlighted && styles.replyPillActive]}
                    onPress={() => handleQuickReply(reply.text)}
                  >
                    <Text style={[styles.replyText, reply.highlighted && styles.replyTextActive]}>{reply.text}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.inputBar}>
              <TextInput
                style={styles.textInput}
                placeholder="Ask your query..."
                placeholderTextColor="#94A3B8"
                value={inputText}
                onChangeText={setInputText}
              />
              <TouchableOpacity
                style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
                onPress={handleSend}
                disabled={!inputText.trim()}
              >
                <Image source={require('../assets/send.png')} style={styles.sendIcon} />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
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
    paddingBottom: 20,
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
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 5,
    justifyContent: 'space-between',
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
  assistantProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  avatarImg: {
    width: 22,
    height: 22,
    tintColor: '#3B82F6',
  },
  onlineDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#070B1E',
  },
  assistantName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  assistantStatus: {
    color: '#3B82F6',
    fontSize: 9,
    fontFamily: FONTS.bold,
    marginTop: 1,
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
  },
  whiteCardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    overflow: 'hidden',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 20,
  },
  encryptionNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 30,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 10,
  },
  noticeIcon: {
    width: 12,
    height: 12,
    tintColor: '#94A3B8',
  },
  noticeText: {
    color: '#94A3B8',
    fontSize: 8,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  messageWrapper: {
    marginBottom: 20,
    maxWidth: '85%',
  },
  botWrapper: {
    alignSelf: 'flex-start',
  },
  userWrapper: {
    alignSelf: 'flex-end',
  },
  messageBubble: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 22,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  botBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  userBubble: {
    backgroundColor: '#3B82F6',
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: FONTS.regular,
  },
  botText: {
    color: '#1E293B',
  },
  userText: {
    color: '#FFFFFF',
  },
  timestamp: {
    fontSize: 9,
    fontFamily: FONTS.bold,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  botTime: {
    color: '#94A3B8',
  },
  userTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  inputSection: {
    backgroundColor: '#FFFFFF',
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    paddingTop: 15,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
  },
  quickRepliesSection: {
    marginBottom: 15,
  },
  quickRepliesScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
  replyPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  replyPillActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
    borderColor: '#3B82F6',
  },
  replyText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  replyTextActive: {
    color: '#3B82F6',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  textInput: {
    flex: 1,
    height: 54,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    paddingHorizontal: 20,
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sendBtn: {
    width: 54,
    height: 54,
    borderRadius: 20,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  sendBtnDisabled: {
    backgroundColor: '#E2E8F0',
    shadowOpacity: 0,
  },
  sendIcon: {
    width: 20,
    height: 20,
    tintColor: '#FFFFFF',
  },
});