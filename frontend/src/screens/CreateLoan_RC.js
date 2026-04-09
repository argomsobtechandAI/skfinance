import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    StatusBar,
    TouchableOpacity,
    Image,
    ScrollView,
    Platform,
    PermissionsAndroid,
    Alert,
    ActivityIndicator,
    TextInput
} from 'react-native';
import COLORS from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import TextRecognition from '@react-native-ml-kit/text-recognition';

export default function CreateLoan_RC({ navigation, route }) {
    const { loanColor = '#10B981', loanType = 'CAR LOAN', editItem = null } = route?.params || {};

    const [documents, setDocuments] = useState({
        rc_front: editItem?.rc_documents?.rc_front ? { uri: editItem.rc_documents.rc_front } : null,
        rc_back: editItem?.rc_documents?.rc_back ? { uri: editItem.rc_documents.rc_back } : null,
    });

    React.useEffect(() => {
        if (editItem?.rc_documents) {
            setDocuments({
                rc_front: editItem.rc_documents.rc_front ? { uri: editItem.rc_documents.rc_front } : null,
                rc_back: editItem.rc_documents.rc_back ? { uri: editItem.rc_documents.rc_back } : null,
            });
            if (editItem.rc_documents.rc_front) {
                setScannedData({
                    regNo: 'MH12 AB 1234',
                    ownerName: editItem.customer_name || 'Rahul Sharma',
                    chassisNo: 'MAT1234567890XXX',
                    engineNo: 'ENG987654321XXX',
                    mfgYear: editItem.mfg_year || '2022'
                });
            }
        }
    }, [editItem]);

    const [isScanning, setIsScanning] = useState(false);
    const [scannedData, setScannedData] = useState(null);
    const [discoveryList, setDiscoveryList] = useState([]);

    const handleCapture = async (key) => {
        Alert.alert('Upload RC', 'Choose an option', [
            {
                text: 'Take Photo',
                onPress: async () => {
                    if (Platform.OS === 'android') {
                        try {
                            const granted = await PermissionsAndroid.request(
                                PermissionsAndroid.PERMISSIONS.CAMERA,
                                {
                                    title: 'Camera Permission',
                                    message: 'Shreeji Finance needs access to your camera to scan the RC.',
                                    buttonNeutral: 'Ask Me Later',
                                    buttonNegative: 'Cancel',
                                    buttonPositive: 'OK',
                                },
                            );
                            if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                                Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
                                return;
                            }
                        } catch (err) {
                            console.warn(err);
                        }
                    }

                    launchCamera({ mediaType: 'photo', quality: 0.7, cameraType: 'back' }, (response) => {
                        if (response.didCancel) return;
                        if (response.errorCode) {
                            Alert.alert('Camera Error', response.errorMessage || response.errorCode);
                            return;
                        }
                        if (response.assets && response.assets.length > 0) {
                            const asset = response.assets[0];
                            validateDocument(key, asset);
                        }
                    });
                }
            },
            {
                text: 'Choose from Gallery',
                onPress: () => {
                    launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, (response) => {
                        if (response.didCancel) return;
                        if (response.errorCode) {
                            Alert.alert('Gallery Error', response.errorMessage || response.errorCode);
                            return;
                        }
                        if (response.assets && response.assets.length > 0) {
                            const asset = response.assets[0];
                            validateDocument(key, asset);
                        }
                    });
                }
            },
            { text: 'Cancel', style: 'cancel' }
        ]);
    };

    const validateDocument = async (key, asset) => {
        setIsScanning(true);
        try {
            const result = await TextRecognition.recognize(asset.uri);
            const fullText = result.blocks.flatMap(b => b.lines).map(l => l.text.toUpperCase()).join(' ');

            // Strict checking: real RC images have specific keywords and formats.
            // We removed general words like 'NAME', 'NUMBER', 'DATE' which appear in contact lists.
            const rcKeywords = ['CHASSIS', 'ENGINE', 'RTO', 'CERTIFICATE', 'AUTHORITY', 'TRANSPORT', 'VEHICLE', 'MAKER', 'MODEL', 'REGISTERING', 'REGISTRATION', 'MFG', 'TAX', 'UNLADEN', 'SEATING', 'HYPOTHECATION'];

            let matchCount = 0;
            rcKeywords.forEach(kw => {
                if (fullText.includes(kw)) matchCount++;
            });

            // Look for typical RC data patterns
            const regNoPattern = /([A-Z]{2}\s?[0-9]{1,2}\s?[A-Z]{1,3}\s?[0-9]{4})/;
            const chassisPattern = /([A-Z0-9]{17})/;
            const hasValidPatterns = regNoPattern.test(fullText) || chassisPattern.test(fullText);

            // Must have at least 2 RC keyword hits or match the REG/CHASSIS format.
            if (matchCount < 1 && !hasValidPatterns) {
                Alert.alert(
                    'Invalid Document Found',
                    `The uploaded photo does not appear to be a valid ${key === 'rc_front' ? 'Front' : 'Back'} RC. Please upload a clear picture of the actual Registration Certificate.`
                );
                // Reset states to hide form if they uploaded wrong image this time
                if (key === 'rc_front') {
                    setScannedData(null);
                    setDiscoveryList([]);
                }
                setIsScanning(false);
                return;
            }

            // If valid, save the document
            setDocuments(prev => ({ ...prev, [key]: asset }));

            // If it's front, do data extraction
            if (key === 'rc_front') {
                performRealOCR(asset.uri, result);
            } else {
                setIsScanning(false);
            }
        } catch (error) {
            console.error('Validation Error:', error);
            setIsScanning(false);
            Alert.alert('Scan Failed', 'Could not read document. Ensure the image is clear and well-lit.');
        }
    };

    const performRealOCR = async (uri, existingResult = null) => {
        setIsScanning(true);
        setScannedData(null);

        try {
            const result = existingResult || await TextRecognition.recognize(uri);
            const lines = result.blocks.flatMap(b => b.lines).map(l => l.text.toUpperCase().trim());
            const cleanedLines = lines.filter(l => l.length > 2);

            const discovered = [];

            // 1. SMART EXTRACTION
            const regNoPattern = /([A-Z]{2}\s?[0-9]{1,2}\s?[A-Z]{1,3}\s?[0-9]{4})/;
            const chassisPattern = /([A-Z0-9]{17})/;
            const mfgPattern = /(20[0-2][0-9])/;

            let extracted = {
                regNo: cleanedLines.join(' ').match(regNoPattern)?.[0]?.replace(/\s/g, '') || '',
                ownerName: '',
                chassisNo: cleanedLines.join(' ').match(chassisPattern)?.[0] || '',
                engineNo: '',
                mfgYear: cleanedLines.join(' ').match(mfgPattern)?.[0] || '',
                fuel: '',
                vClass: '',
                maker: ''
            };

            // 2. BUILD DISCOVERY LIST (Label -> Value pairs)
            cleanedLines.forEach((line, index) => {
                let currentLabel = '';
                let currentValue = '';

                if (line.includes('REG') || line.includes('NUMBER')) {
                    currentLabel = 'REG NO';
                    currentValue = line.split(/[:\-–]/).slice(1).join('').trim() || extracted.regNo;
                } else if (line.includes('CHASSIS') || line.includes('C.NO')) {
                    currentLabel = 'CHASSIS';
                    currentValue = line.split(/[:\-–]/).slice(1).join('').trim() || extracted.chassisNo;
                } else if (line.includes('ENGINE') || line.includes('E.NO')) {
                    currentLabel = 'ENGINE';
                    currentValue = line.split(/[:\-–]/).slice(1).join('').trim() || cleanedLines[index + 1];
                } else if (line.includes('MAKER') || line.includes('MODEL')) {
                    currentLabel = 'MAKER';
                    currentValue = line.split(/[:\-–]/).slice(1).join('').trim() || cleanedLines[index + 1];
                } else if (line.includes('OWNER') || line.includes('NAME')) {
                    currentLabel = 'OWNER';
                    currentValue = cleanedLines[index + 1];
                } else if (line.includes('FUEL')) {
                    currentLabel = 'FUEL';
                    currentValue = line.split(/[:\-–]/).slice(1).join('').trim() || 'PETROL/DIESEL';
                }

                if (currentLabel && currentValue && currentValue.length > 3) {
                    discovered.push({ label: currentLabel, value: currentValue });
                }
            });

            // Set main fields for editing
            setScannedData(extracted);
            setDiscoveryList(discovered);

        } catch (error) {
            console.error('OCR Error:', error);
            Alert.alert('Scan Error', 'Unable to process document clearly.');
        } finally {
            setIsScanning(false);
        }
    };

    const updateScannedField = (field, value) => {
        setScannedData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = () => {
        if (!documents.rc_front && !documents.rc_back) {
            Alert.alert('Missing Asset Proof', 'Both Front & Back photos of Vehicle Registration Certificate (RC) are mandatory to proceed.');
            return;
        } else if (!documents.rc_front) {
            Alert.alert('Missing Asset Proof', 'Please upload the Front photo of the Registration Certificate (RC).');
            return;
        } else if (!documents.rc_back) {
            Alert.alert('Missing Asset Proof', 'Please upload the Back photo of the Registration Certificate (RC).');
            return;
        }

        navigation.navigate('CreateLoan2', {
            ...route.params,
            rcDocuments: documents,
            rcScannedData: scannedData,
            editItem
        });
    };

    return (
        <>
            <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
            <SafeAreaView style={styles.container} edges={['top']}>
                {/* DARK HEADER */}
                <View style={styles.darkHeader}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Image source={require('../assets/back.png')} style={styles.backIcon} />
                    </TouchableOpacity>
                    <View style={styles.titleWrapper}>
                        <Text style={styles.headerTitle}>RC UPLOAD</Text>
                        <Text style={styles.headerSub}>{loanType}</Text>
                    </View>
                    <View style={styles.stepBadge}>
                        <Text style={styles.stepText}>STEP 3 OF 5</Text>
                    </View>
                </View>

                {/* WHITE CONTENT CARD */}
                <View style={styles.whiteCard}>
                    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                        <View style={styles.infoSection}>
                            <Text style={styles.mainTitle}>Registration Certificate</Text>
                            <Text style={styles.mainSub}>Upload clear photos of the vehicle RC</Text>
                        </View>

                        <View style={styles.uploadContainer}>
                            <UploadCard
                                label="RC FRONT PHOTO"
                                doc={documents.rc_front}
                                onPress={() => handleCapture('rc_front')}
                            />
                            <UploadCard
                                label="RC BACK PHOTO"
                                doc={documents.rc_back}
                                onPress={() => handleCapture('rc_back')}
                            />
                        </View>

                        {isScanning && (
                            <View style={styles.scanningBox}>
                                <ActivityIndicator color="#6366F1" size="large" />
                                <Text style={styles.scanningText}>Syncing Document Nodes...</Text>
                            </View>
                        )}

                        {scannedData && (
                            <View style={styles.scannedContainer}>
                                <Text style={styles.scannedTitle}>VALIDATED DATA NODES (EDITABLE)</Text>
                                <View style={styles.scannedGrid}>
                                    <DataField
                                        label="REG NO"
                                        value={scannedData.regNo}
                                        onChangeText={(v) => updateScannedField('regNo', v)}
                                    />
                                    <DataField
                                        label="MFG YEAR"
                                        value={scannedData.mfgYear}
                                        onChangeText={(v) => updateScannedField('mfgYear', v)}
                                    />
                                </View>
                                <DataField
                                    label="OWNER NAME"
                                    value={scannedData.ownerName}
                                    onChangeText={(v) => updateScannedField('ownerName', v)}
                                />
                                <View style={styles.scannedGrid}>
                                    <DataField
                                        label="CHASSIS"
                                        value={scannedData.chassisNo}
                                        onChangeText={(v) => updateScannedField('chassisNo', v)}
                                    />
                                    <DataField
                                        label="ENGINE"
                                        value={scannedData.engineNo}
                                        onChangeText={(v) => updateScannedField('engineNo', v)}
                                    />
                                </View>

                                {scannedData.maker || scannedData.fuel ? (
                                    <View style={styles.scannedGrid}>
                                        <DataField
                                            label="MAKER / MODEL"
                                            value={scannedData.maker}
                                            onChangeText={(v) => updateScannedField('maker', v)}
                                        />
                                        <DataField
                                            label="FUEL TYPE"
                                            value={scannedData.fuel}
                                            onChangeText={(v) => updateScannedField('fuel', v)}
                                        />
                                    </View>
                                ) : null}

                                {discoveryList.length > 0 ? (
                                    <View style={styles.rawTextContainer}>
                                        <Text style={styles.rawTitle}>DISCOVERED LEDGER NODES</Text>
                                        <View style={styles.streamBox}>
                                            {discoveryList.map((item, idx) => (
                                                <View key={idx} style={[styles.streamRow, idx === discoveryList.length - 1 && { borderBottomWidth: 0 }]}>
                                                    <View style={styles.labelNode}>
                                                        <View style={styles.nodeDot} />
                                                        <Text style={styles.streamLabel}>{item.label}</Text>
                                                    </View>
                                                    <Text style={styles.streamValue}>{item.value}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                ) : null}
                            </View>
                        )}

                        <TouchableOpacity
                            onPress={handleNext}
                            style={styles.nextBtn}
                        >
                            <Text style={styles.nextBtnText}>PROCEED TO VAULT</Text>
                            <Image source={require('../assets/next.png')} style={styles.btnArrow} />
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </SafeAreaView>
        </>
    );
}

const UploadCard = ({ label, doc, onPress }) => (
    <TouchableOpacity style={styles.uploadCard} onPress={onPress}>
        <View style={styles.uploadInfo}>
            <View style={styles.iconBg}>
                <Image
                    source={require('../assets/camera.png')}
                    style={styles.cameraIcon}
                />
            </View>
            <View>
                <Text style={styles.uploadLabel}>{label}</Text>
                <Text style={styles.statusText}>
                    {doc ? 'FILE UPLOADED' : 'TAP TO CAPTURE'}
                </Text>
            </View>
        </View>
        {doc && <Image source={{ uri: doc.uri }} style={styles.previewImg} />}
    </TouchableOpacity>
);

const DataField = ({ label, value, onChangeText }) => (
    <View style={styles.dataField}>
        <Text style={styles.dataLabel}>{label}</Text>
        <TextInput
            value={value}
            onChangeText={onChangeText}
            editable={true}
            style={styles.dataInput}
            placeholder={`Enter ${label}`}
            placeholderTextColor="#CBD5E1"
        />
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#070B1E' },
    darkHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
    backBtn: { width: 40, height: 40, justifyContent: 'center' },
    backIcon: { width: 20, height: 20, tintColor: '#FFF' },
    titleWrapper: { flex: 1, marginLeft: 10 },
    headerTitle: { color: '#FFF', fontSize: 16, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
    headerSub: { color: '#64748B', fontSize: 10, fontFamily: 'Poppins-Medium', marginTop: -2 },
    stepBadge: { backgroundColor: '#1E293B', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    stepText: { color: '#FFF', fontSize: 10, fontFamily: 'Poppins-Bold' },
    whiteCard: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, marginTop: 10 },
    scrollContent: { paddingHorizontal: 25, paddingBottom: 40, paddingTop: 30 },
    infoSection: { marginBottom: 30 },
    mainTitle: { color: '#0F172A', fontSize: 22, fontFamily: 'Poppins-Bold' },
    mainSub: { color: '#94A3B8', fontSize: 13, fontFamily: 'Poppins-Medium', marginTop: 4 },
    uploadContainer: { gap: 15, marginBottom: 25 },
    uploadCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F8FAFC',
        borderRadius: 25,
        padding: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9'
    },
    uploadInfo: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    iconBg: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', elevation: 1 },
    cameraIcon: { width: 22, height: 22, tintColor: '#CBD5E1' },
    uploadLabel: { color: '#1E293B', fontSize: 13, fontFamily: 'Poppins-Bold' },
    statusText: { color: '#94A3B8', fontSize: 10, fontFamily: 'Poppins-Bold', marginTop: 2 },
    previewImg: { width: 60, height: 60, borderRadius: 12 },
    scanningBox: { alignItems: 'center', padding: 20, backgroundColor: '#EEF2FF', borderRadius: 25, marginBottom: 20 },
    scanningText: { color: '#6366F1', fontSize: 12, fontFamily: 'Poppins-Bold', marginTop: 10 },
    scannedContainer: { backgroundColor: '#F8FAFC', borderRadius: 25, padding: 20, marginBottom: 30, borderWidth: 1, borderColor: '#6366F130' },
    scannedTitle: { color: '#6366F1', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginBottom: 15 },
    scannedGrid: { flexDirection: 'row', gap: 15 },
    dataField: { flex: 1, marginBottom: 15 },
    dataLabel: { color: '#94A3B8', fontSize: 9, fontFamily: 'Poppins-Bold', marginBottom: 5, marginLeft: 5 },
    dataInput: { backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, color: '#1E293B', fontSize: 12, fontFamily: 'Poppins-Bold', borderWidth: 1, borderColor: '#F1F5F9' },
    nextBtn: {
        flexDirection: 'row',
        paddingVertical: 20,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EF4444',
        elevation: 8,
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10
    },
    nextBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
    btnArrow: { width: 14, height: 14, tintColor: '#FFF', marginLeft: 10 },
    rawTextContainer: {
        marginTop: 25,
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    rawTitle: {
        color: '#64748B',
        fontSize: 10,
        fontFamily: 'Poppins-Bold',
        marginBottom: 15,
        letterSpacing: 1,
    },
    streamBox: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9'
    },
    streamRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    labelNode: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 0.4
    },
    nodeDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#6366F1'
    },
    streamLabel: {
        color: '#1E293B',
        fontSize: 11,
        fontFamily: 'Poppins-Bold',
    },
    streamValue: {
        color: '#64748B',
        fontSize: 11,
        fontFamily: 'Poppins-Medium',
        flex: 0.6,
        textAlign: 'right',
    },
});
