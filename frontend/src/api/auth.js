//src/api//auth.js
import client from './client';

export const login = async (data) => {
  try {
    const payload = typeof data === 'object' ? data : { phone: data };
    console.log('[FrontEnd] Login API Call:', payload);
    const response = await client.post('/auth/login', payload);
    console.log('[FrontEnd] Login API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Login API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const register = async (data) => {
  try {
    const payload = typeof data === 'object' ? data : { phone: data };
    console.log('[FrontEnd] Register API Call:', payload);
    const response = await client.post('/auth/register', payload);
    console.log('[FrontEnd] Register API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Register API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const verifyOtp = async (phone, otp) => {
  try {
    console.log('[FrontEnd] Verify OTP API Call:', { phone, otp });
    const response = await client.post('/auth/verify-otp', { phone, otp });
    console.log('[FrontEnd] Verify OTP API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Verify OTP API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const createProfile = async (profileData) => {
  try {
    console.log('[FrontEnd] Create Profile API Call:', profileData);
    const response = await client.post('/user/profile', profileData);
    console.log('[FrontEnd] Create Profile API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Create Profile API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const getProfile = async () => {
  try {
    console.log('[FrontEnd] Get Profile API Call');
    const response = await client.get('/user/profile');
    console.log('[FrontEnd] Get Profile API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Get Profile API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const employeeLogin = async (email, password) => {
  try {
    console.log('[FrontEnd] Employee Login API Call:', { email });
    const response = await client.post('/auth/login', { email, password });
    console.log('[FrontEnd] Employee Login API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Employee Login API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const partnerRegister = async (phone) => {
  try {
    console.log('[FrontEnd] Partner Register API Call:', { phone });
    const response = await client.post('/auth/partner/register', { phone });
    console.log('[FrontEnd] Partner Register API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Partner Register API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const createPartnerProfile = async (profileData) => {
  try {
    console.log('[FrontEnd] Create Partner Profile API Call');
    const response = await client.post('/partner/profile', profileData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      transformRequest: (data, headers) => {
        return data; // Ensure FormData is not transformed
      },
      timeout: 120000, // 2 minutes for uploads
    });
    console.log('[FrontEnd] Create Partner Profile API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Create Partner Profile API Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error: Check Payload Size or Server IP' };
  }
};
export const updatePartnerStatus = async (userId, status) => {
  try {
    console.log('[FrontEnd] Update Status Call:', { userId, status });
    const response = await client.post('/admin/partner/status', { user_id: userId, status });
    console.log('[FrontEnd] Update Status Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('[FrontEnd] Update Status Error:', error.response ? error.response.data : error.message);
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};

export const resetPartnerRegistration = async () => {
  try {
    const response = await client.post('/partner/reset');
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : { error: 'Network Error' };
  }
};
