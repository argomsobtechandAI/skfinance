import axios from 'axios';
import client from './client';

/* =========================
   ADMIN API
========================= */

// Get all employees
export const getEmployees = async () => {
    try {
        const response = await client.get('/admin/employees');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { error: 'Network Error' };
    }
};

// Create Employee (Register)
export const createEmployee = async (phone) => {
    // This uses the existing auth registration flow, but maybe handled differently?
    // For now, let's assume we just trigger the register API on behalf of them or just skip?
    // Actually, user requirement says "create employee accounts".
    // We can use the Auth Register API but assign role 'EMPLOYEE' in DB manually later?
    // OR create a dedicated admin endpoint to create user with role.
    
    // Simplest: Admin creates user entry in Profiles directly? No, need Auth UUID.
    // Let's stick to standard flow: Admin enters phone -> OTP sent to that phone -> Employee verifies.
    // OR Admin creates a "pre-approved" profile.
    // Let's implement a simple "Invite" or just manually create for now.
    
    // Re-reading requirement: "The admin can create employee accounts"
    return null; // Placeholder to be clarified or implemented via backend
};

// Assign Loan
export const assignLoan = async (loanId, employeeId) => {
    try {
        const response = await client.post('/admin/assign-loan', { loanId, employeeId });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { error: 'Network Error' };
    }
};

// Get All Loans
export const getAllLoans = async (filters = {}) => {
    try {
        const query = new URLSearchParams(filters).toString();
        const response = await client.get(`/admin/all-loans?${query}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { error: 'Network Error' };
    }
};

/* =========================
   EMPLOYEE API
========================= */

// Get Assigned Loans
export const getAssignedLoans = async () => {
    try {
        const response = await client.get('/employee/assigned-loans');
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { error: 'Network Error' };
    }
};

// Verify Loan
export const verifyLoan = async (loanId, status, remarks) => {
    try {
        const response = await client.post('/employee/verify-loan', { loanId, status, remarks });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { error: 'Network Error' };
    }
};
