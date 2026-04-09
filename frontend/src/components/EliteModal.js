import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';
import COLORS from '../constants/colors';

const { width } = Dimensions.get('window');

const EliteModal = ({ visible, title, message, type, onConfirm, onClose }) => {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modalCard}>
                    <View style={[styles.iconContainer, 
                    type === 'success' ? styles.successBg : type === 'otp' ? styles.otpBg : type === 'pending' ? styles.pendingBg : styles.errorBg
                    ]}>
                        <Image
                            source={
                                type === 'success'
                                    ? require('../assets/security.png')
                                    : type === 'otp'
                                        ? require('../assets/lock.png')
                                        : type === 'pending'
                                            ? require('../assets/clock.png')
                                            : require('../assets/security.png')
                            }
                            style={[styles.icon, { tintColor: type === 'success' ? '#10B981' : type === 'otp' ? '#6366F1' : type === 'pending' ? '#F59E0B' : '#EF4444' }]}
                        />
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <TouchableOpacity
                        style={[styles.button, { backgroundColor: type === 'success' ? '#10B981' : type === 'pending' ? '#F59E0B' : type === 'error' ? '#EF4444' : COLORS.primary }]}
                        onPress={onConfirm || onClose}
                    >
                        <Text style={styles.buttonText}>{type === 'otp' ? 'PROCEED' : 'OKAY'}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(7, 11, 30, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
    },
    modalCard: {
        width: width - 60,
        backgroundColor: '#FFFFFF',
        borderRadius: 35,
        padding: 30,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.3,
        shadowRadius: 30,
        elevation: 20,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    successBg: { backgroundColor: '#ECFDF5' },
    otpBg: { backgroundColor: '#EEF2FF' },
    pendingBg: { backgroundColor: '#FFFBEB' },
    errorBg: { backgroundColor: '#FEF2F2' },
    icon: {
        width: 35,
        height: 35,
    },
    title: {
        fontSize: 22,
        fontFamily: 'Poppins-Bold',
        color: '#0F172A',
        textAlign: 'center',
        marginBottom: 12,
    },
    message: {
        fontSize: 14,
        fontFamily: 'Poppins-Medium',
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
    },
    button: {
        width: '100%',
        height: 56,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontFamily: 'Poppins-Bold',
        letterSpacing: 1,
    },
});

export default EliteModal;
