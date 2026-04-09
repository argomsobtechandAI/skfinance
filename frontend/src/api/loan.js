import client from './client';
import { Platform } from 'react-native';

/**
 * Submit Personal Loan Application
 */
export const submitPersonalLoan = async (payload) => {
  const formData = new FormData();

  // Text Fields
  const textFields = [
    'customer_name', 'mobile_number', 'city', 'monthly_income',
    'loan_type', 'loan_amount', 'tenure', 'employment_status',
    'employer_name', 'existing_emis', 'pan_number', 'aadhaar_number',
    'current_city'
  ];

  textFields.forEach(field => {
    if (payload[field] !== undefined && payload[field] !== null) {
      formData.append(field, String(payload[field]));
    }
  });

  // Handle Files
  const fileFields = ['pan_image', 'aadhaar_front_image', 'aadhaar_back_image', 'bank_statement', 'selfie'];
  fileFields.forEach(field => {
    const file = payload[field];
    if (file && file.uri) {
      formData.append(field, {
        uri: file.uri,
        type: file.type || 'image/jpeg',
        name: file.fileName || `${field}.jpg`
      });
    }
  });

  try {
    const response = await client.post('/loans/apply', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000,
    });
    return response.data;
  } catch (error) {
    console.error('❌ Personal Loan Submission Error:', error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

/**
 * Submit Lead Application
 */
export const submitLoanApplication = async (payload) => {
  const formData = new FormData();

  // Text Fields
  const textFields = [
    'customer_name', 'mobile_number', 'city', 'monthly_yield',
    'loan_type', 'vehicle_make', 'vehicle_model', 'mfg_year',
    'fuel_type', 'asset_value', 'pan_number', 'aadhaar_number'
  ];

  textFields.forEach(field => {
    const val = payload[field];
    // Skip undefined, null, and empty strings (empty strings break numeric validation)
    if (val !== undefined && val !== null && val !== '') {
      formData.append(field, String(val));
    }
  });

  // Handle Documents (Vault)
  if (payload.documents) {
    Object.keys(payload.documents).forEach(key => {
      const file = payload.documents[key];
      if (file && file.uri) {
        formData.append(`documents[${key}]`, {
          uri: file.uri,
          type: file.type || 'image/jpeg',
          name: file.fileName || `${key}.jpg`
        });
      }
    });
  }

  // Handle RC Documents
  if (payload.rc_documents) {
    Object.keys(payload.rc_documents).forEach(key => {
      const file = payload.rc_documents[key];
      if (file && file.uri) {
        formData.append(`rc_documents[${key}]`, {
          uri: file.uri,
          type: file.type || 'image/jpeg',
          name: file.fileName || `${key}.jpg`
        });
      }
    });
  }

  try {
    const response = await client.post('/leads/create', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 120000,
    });
    return response.data;
  } catch (error) {
    console.error('❌ Lead Submission Error:', JSON.stringify(error.response?.data || error.message));
    throw error.response?.data || error;
  }
};

/**
 * Update Existing Lead
 */
export const updateLoanApplication = async (id, payload) => {
  const formData = new FormData();
  formData.append('_method', 'PUT'); // Laravel requirement for multipart PUT requests

  // Text Fields
  const textFields = [
    'customer_name', 'mobile_number', 'city', 'monthly_yield',
    'loan_type', 'vehicle_make', 'vehicle_model', 'mfg_year',
    'fuel_type', 'asset_value', 'pan_number', 'aadhaar_number', 'status'
  ];

  textFields.forEach(field => {
    const val = payload[field];
    if (val !== undefined && val !== null && val !== '') {
      formData.append(field, String(val));
    }
  });

  // Handle Documents
  if (payload.documents) {
    Object.keys(payload.documents).forEach(key => {
      const file = payload.documents[key];
      if (file && file.uri && !file.uri.startsWith('http') && !file.uri.startsWith('/storage')) {
        formData.append(`documents[${key}]`, {
          uri: file.uri,
          type: file.type || 'image/jpeg',
          name: file.fileName || `${key}.jpg`
        });
      }
    });
  }

  // Handle RC Documents
  if (payload.rc_documents) {
    Object.keys(payload.rc_documents).forEach(key => {
      const file = payload.rc_documents[key];
      if (file && file.uri && !file.uri.startsWith('http') && !file.uri.startsWith('/storage')) {
        formData.append(`rc_documents[${key}]`, {
          uri: file.uri,
          type: file.type || 'image/jpeg',
          name: file.fileName || `${key}.jpg`
        });
      }
    });
  }

  try {
    const response = await client.post(`/leads/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000,
    });
    return response.data;
  } catch (error) {
    console.error('❌ Lead Update Error:', error.response?.data || error.message);
    throw error.response?.data || error;
  }
};


/**
 * Get My Leads
 */
export const getMyLeads = async () => {
  try {
    const response = await client.get('/leads');
    return response.data;
  } catch (error) {
    console.error('❌ Get Leads Error:', error.response?.data || error.message);
    throw error.response?.data || error;
  }
};
/**
 * Get My Loans
 */
export const getMyLoans = async () => {
  try {
    const response = await client.get('/loans');
    return response.data;
  } catch (error) {
    console.error('❌ Get Loans Error:', error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

/**
 * Get My Notifications
 */
export const getNotifications = async (page = 1) => {
  try {
    const response = await client.get(`/user/notifications?page=${page}`);
    return response.data;
  } catch (error) {
    console.error('❌ Get Notifications Error:', error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

/**
 * Get Messages
 */
export const getMessages = async () => {
  try {
    const response = await client.get('/user/messages');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

/**
 * Send Message
 */
export const sendMsg = async (message) => {
  try {
    const response = await client.post('/user/messages', { message });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
/**
 * Submit Elite Offer Application
 */
export const submitEliteApplication = async (payload) => {
  try {
    const response = await client.post('/loans/elite/apply', payload);
    return response.data;
  } catch (error) {
    console.error('❌ Elite Submission Error:', error.response?.data || error.message);
    throw error.response?.data || error;
  }
};
