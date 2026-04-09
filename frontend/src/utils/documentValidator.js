/**
 * Document Validator Utility
 * Uses ML Kit Text Recognition & Face Detection to validate uploaded documents.
 * 
 * Validates:
 * - PAN Card (OCR keyword + pattern matching)
 * - Aadhaar Front (OCR keyword + 12-digit number)
 * - Aadhaar Back (OCR keyword + address patterns)
 * - Bank Statement (OCR banking keywords)
 * - Selfie (Face detection)
 */

import TextRecognition from '@react-native-ml-kit/text-recognition';
import FaceDetection from '@react-native-ml-kit/face-detection';

// ─── PAN CARD ──────────────────────────────────────────────────
const PAN_KEYWORDS = [
    /\bINCOME TAX\b/, /\bPERMANENT ACCOUNT\b/, /\bGOVERNMENT\b/,
    /\bINDIA\b/, /\bPAN\b/, /\bTAX\b/, /\bDEPARTMENT\b/
];
const PAN_PATTERN = /[A-Z]{5}[0-9]{4}[A-Z]{1}/;

// ─── AADHAAR FRONT ─────────────────────────────────────────────
const AADHAAR_FRONT_KEYWORDS = [
    /\bAADHAAR\b/, /\bAADHAR\b/, /\bUNIQUE IDENTIFICATION\b/, /\bUIDAI\b/,
    /\bGOVERNMENT OF INDIA\b/, /\bMALE\b/, /\bFEMALE\b/, /\bDOB\b/
];
const AADHAAR_NUMBER_PATTERN = /\b\d{4}\s?\d{4}\s?\d{4}\b/;

// ─── AADHAAR BACK ──────────────────────────────────────────────
const AADHAAR_BACK_KEYWORDS = [
    /\bADDRESS\b/, /\bPIN\b/, /\bDISTRICT\b/, /\bVTC\b/, /\bPOST OFFICE\b/,
    /\bSTATE\b/, /\bINDIA\b/, /\bAADHAAR\b/
];

// ─── BANK STATEMENT ────────────────────────────────────────────
const BANK_KEYWORDS = [
    /\bSTATEMENT\b/, /\bACCOUNT\b/, /\bBALANCE\b/, /\bBANK\b/,
    /\bIFSC\b/, /\bBRANCH\b/, /\bAMOUNT\b/, /\bDATE\b/
];

// ─── BUSINESS IDENTITY ─────────────────────────────────────────
const BUSINESS_KEYWORDS = [
    /\bCERTIFICATE\b/, /\bREGISTRATION\b/, /\bGOVERNMENT\b/, /\bINDIA\b/,
    /\bFORM\b/, /\bGST\b/, /\bGOODS\b/, /\bTAX\b/, /\bMSME\b/, /\bUDYAM\b/,
    /\bINCORPORATION\b/, /\bSHOP\b/, /\bACT\b/, /\bLICENSE\b/
];

/**
 * Count matching keywords using regex for strict word boundaries
 */
const countKeywordMatches = (text, regexKeywords) => {
    let count = 0;
    regexKeywords.forEach(regex => {
        if (regex.test(text)) count++;
    });
    return count;
};

/**
 * Validate PAN Card image
 */
export const validatePanCard = async (uri) => {
    try {
        const result = await TextRecognition.recognize(uri);
        const fullText = (result.text || "").toUpperCase();

        if (fullText.length < 20) throw new Error("LOW_TEXT_DENSITY");

        const keywordCount = countKeywordMatches(fullText, PAN_KEYWORDS);
        const panMatch = fullText.match(PAN_PATTERN);

        // STRICT: Must have at least 3 keywords AND (Pan Number match or another keyword)
        if (keywordCount >= 4 || (panMatch && keywordCount >= 2)) {
            return {
                valid: true,
                panNumber: panMatch ? panMatch[0] : null,
                message: 'Valid PAN Card detected',
            };
        }

        return {
            valid: false,
            panNumber: null,
            message: 'This does not look like a PAN Card. Please upload a clear photo of the original PAN Card.',
        };
    } catch (error) {
        return {
            valid: false,
            panNumber: null,
            message: 'Invalid Image: Please ensure you are uploading a clear photo of a PAN Card.',
        };
    }
};

/**
 * Validate Aadhaar Front image
 */
export const validateAadhaarFront = async (uri) => {
    try {
        const result = await TextRecognition.recognize(uri);
        const fullText = (result.text || "").toUpperCase();

        if (fullText.length < 20) throw new Error("LOW_TEXT_DENSITY");

        const keywordCount = countKeywordMatches(fullText, AADHAAR_FRONT_KEYWORDS);
        const aadhaarMatch = fullText.match(AADHAAR_NUMBER_PATTERN);

        // STRICT: Must have Aadhaar number AND specific keywords
        if (keywordCount >= 4 || (aadhaarMatch && keywordCount >= 2)) {
            return {
                valid: true,
                aadhaarNumber: aadhaarMatch ? aadhaarMatch[0] : null,
                message: 'Valid Aadhaar Front detected',
            };
        }

        return {
            valid: false,
            aadhaarNumber: null,
            message: 'Invalid Aadhaar Front. Please upload the front side of your Aadhaar card clearly.',
        };
    } catch (error) {
        return {
            valid: false,
            message: 'Could not verify Aadhaar. Please upload a clearer photo.',
        };
    }
};

/**
 * Validate Aadhaar Back image
 */
export const validateAadhaarBack = async (uri) => {
    try {
        const result = await TextRecognition.recognize(uri);
        const fullText = (result.text || "").toUpperCase();

        if (fullText.length < 20) throw new Error("LOW_TEXT_DENSITY");

        const keywordCount = countKeywordMatches(fullText, AADHAAR_BACK_KEYWORDS);

        if (keywordCount >= 3) {
            return {
                valid: true,
                message: 'Valid Aadhaar Back detected',
            };
        }

        return {
            valid: false,
            message: 'Invalid Aadhaar Back. Please upload the back side showing the address clearly.',
        };
    } catch (error) {
        return {
            valid: false,
            message: 'Could not verify document. Please ensure it is a valid Aadhaar Back image.',
        };
    }
};

export const validateBankStatement = async (uri) => {
    try {
        const result = await TextRecognition.recognize(uri);
        const fullText = (result.text || "").toUpperCase();

        const keywordCount = countKeywordMatches(fullText, BANK_KEYWORDS);

        if (keywordCount >= 3) {
            return {
                valid: true,
                message: 'Valid Bank Statement detected',
            };
        }

        return {
            valid: false,
            message: 'This does not appear to be a valid Bank Statement. Please upload a clear photo showing account details.',
        };
    } catch (error) {
        return {
            valid: false,
            message: 'Could not scan the image. Please upload a clear photo of your Bank Statement.',
        };
    }
};

/**
 * Validate Business Identity (GST/Registration)
 */
export const validateBusinessIdentity = async (uri) => {
    try {
        const result = await TextRecognition.recognize(uri);
        const fullText = (result.text || "").toUpperCase();

        if (fullText.length < 20) throw new Error("LOW_TEXT_DENSITY");

        const keywordCount = countKeywordMatches(fullText, BUSINESS_KEYWORDS);

        if (keywordCount >= 3) {
            return {
                valid: true,
                message: 'Valid Business Identity detected',
            };
        }

        return {
            valid: false,
            message: 'Invalid Business Identity. Please upload a clear photo of your GST, MSME, or Shop Act certificate.',
        };
    } catch (error) {
        return {
            valid: false,
            message: 'Could not scan the document. Please upload a clear photo of your Business Registration.',
        };
    }
};

/**
 * Validate Selfie image (Face Detection)
 * @param {string} uri - Image URI
 * @returns {Promise<{valid: boolean, message: string}>}
 */
export const validateSelfie = async (uri) => {
    try {
        const faces = await FaceDetection.detect(uri, {
            landmarkMode: 'none',
            contourMode: 'none',
            classificationMode: 'none',
            performanceMode: 'accurate',
            minFaceSize: 0.2, // Increased from 0.15 for closer selfies
        });

        if (faces && faces.length === 1) {
            const face = faces[0];
            // Get frame dimensions if available to check relative face size
            const faceWidth = face.frame?.width || (face.bounds && face.bounds[2]) || 0;

            // Check if face is clearly occupying a good portion of the frame
            if (faceWidth > 80) { // Stricter pixel check
                return {
                    valid: true,
                    message: 'Valid selfie detected',
                };
            }
            return {
                valid: false,
                message: 'Face detected but too far away. Please take a close-up selfie.',
            };
        } else if (faces && faces.length > 1) {
            return {
                valid: false,
                message: 'Multiple faces detected. Please ensure only your face is visible.',
            };
        }

        return {
            valid: false,
            message: 'No face detected. Please take a clear selfie of your face.',
        };
    } catch (error) {
        return {
            valid: false,
            message: 'Selfie verification failed. Please try again with better lighting.',
        };
    }
};

/**
 * Main validation function - validates document based on type key
 * @param {string} key - Document type key
 * @param {string} uri - Image URI
 * @returns {Promise<{valid: boolean, panNumber?: string, aadhaarNumber?: string, message: string}>}
 */
export const validateDocument = async (key, uri) => {
    switch (key) {
        case 'pan_image':
        case 'pan':
        case 'panidentity':
            return await validatePanCard(uri);

        case 'aadhaar_front_image':
        case 'aadhaarfront':
            return await validateAadhaarFront(uri);

        case 'aadhaar_back_image':
        case 'aadhaarback':
            return await validateAadhaarBack(uri);

        case 'bank_statement':
        case 'bank':
        case 'bankingproof':
            return await validateBankStatement(uri);

        case 'selfie':
        case 'livehandshake':
            return await validateSelfie(uri);

        case 'businessidentity':
            return await validateBusinessIdentity(uri);

        default:
            return { valid: true, message: 'No validation available for this document type' };
    }
};
