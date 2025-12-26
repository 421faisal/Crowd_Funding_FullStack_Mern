// Payment Configuration for Pakistani Payment Methods
const PAYMENT_CONFIG = {
    easypaisa: {
        accountName: 'Muhammad Faisal Bilal',
        accountNumber: '03117589025',
        displayName: 'Easypaisa',
        instructions: [
            'Open your Easypaisa app or dial *786#',
            'Select "Send Money"',
            'Enter account number: 03117589025',
            'Enter the donation amount',
            'Confirm the transaction',
            'Save the transaction ID for your records'
        ],
        logo: '/assets/easypaisa-logo.png'
    },
    jazzcash: {
        accountName: 'Muhammad Faisal Bilal',
        accountNumber: '03117589025',
        displayName: 'JazzCash',
        instructions: [
            'Open your JazzCash app or dial *786#',
            'Select "Send Money"',
            'Enter account number: 03117589025',
            'Enter the donation amount',
            'Confirm the transaction',
            'Save the transaction ID for your records'
        ],
        logo: '/assets/jazzcash-logo.png'
    },
    bank_transfer: {
        accountName: 'Muhammad Faisal Bilal',
        displayName: 'Bank Transfer',
        instructions: [
            'Contact admin for bank details',
            'Use reference: Campaign ID in transfer notes',
            'Share transaction receipt'
        ]
    },
    credit_card: {
        displayName: 'Credit/Debit Card',
        instructions: [
            'Credit card payment integration coming soon',
            'Please use Easypaisa or JazzCash for now'
        ],
        disabled: true
    }
};

// Get payment methods list
const getPaymentMethods = () => {
    return Object.entries(PAYMENT_CONFIG)
        .filter(([key, config]) => !config.disabled)
        .map(([key, config]) => ({
            value: key,
            label: config.displayName,
            accountNumber: config.accountNumber,
            accountName: config.accountName
        }));
};

// Get payment instructions
const getPaymentInstructions = (paymentMethod) => {
    return PAYMENT_CONFIG[paymentMethod] || null;
};

module.exports = {
    PAYMENT_CONFIG,
    getPaymentMethods,
    getPaymentInstructions
};
