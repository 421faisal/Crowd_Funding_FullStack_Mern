const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

// Email templates
const emailTemplates = {
    welcome: (userName) => ({
        subject: 'Welcome to FundFlow! 🎉',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">Welcome to FundFlow!</h1>
        <p>Hi ${userName},</p>
        <p>Thank you for joining FundFlow, your platform for bringing creative ideas to life!</p>
        <p>You can now:</p>
        <ul>
          <li>Create and manage crowdfunding campaigns</li>
          <li>Support amazing projects from creators worldwide</li>
          <li>Track your donations and campaign progress</li>
        </ul>
        <p>Get started by exploring campaigns or creating your own!</p>
        <a href="http://localhost:8080/campaigns" style="display: inline-block; padding: 12px 24px; background-color: #6366f1; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">
          Explore Campaigns
        </a>
        <p style="margin-top: 32px; color: #666; font-size: 14px;">
          Best regards,<br>
          The FundFlow Team
        </p>
      </div>
    `,
    }),

    campaignApproved: (campaignTitle, campaignId) => ({
        subject: '✅ Your Campaign Has Been Approved!',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #10b981;">Campaign Approved! 🎉</h1>
        <p>Great news! Your campaign "<strong>${campaignTitle}</strong>" has been approved and is now live!</p>
        <p>Your campaign is now visible to all users and ready to receive donations.</p>
        <a href="http://localhost:8080/campaigns/${campaignId}" style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">
          View Your Campaign
        </a>
        <p style="margin-top: 32px; color: #666; font-size: 14px;">
          Best of luck with your campaign!<br>
          The FundFlow Team
        </p>
      </div>
    `,
    }),

    campaignRejected: (campaignTitle, reason) => ({
        subject: 'Campaign Review Update',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #ef4444;">Campaign Review Update</h1>
        <p>We've reviewed your campaign "<strong>${campaignTitle}</strong>".</p>
        <p>Unfortunately, we cannot approve it at this time for the following reason:</p>
        <div style="background-color: #fee2e2; padding: 16px; border-left: 4px solid #ef4444; margin: 16px 0;">
          <p style="margin: 0;">${reason || 'Please review our campaign guidelines and resubmit.'}</p>
        </div>
        <p>You can edit your campaign and resubmit it for review.</p>
        <a href="http://localhost:8080/dashboard" style="display: inline-block; padding: 12px 24px; background-color: #6366f1; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">
          Go to Dashboard
        </a>
        <p style="margin-top: 32px; color: #666; font-size: 14px;">
          If you have questions, please contact our support team.<br>
          The FundFlow Team
        </p>
      </div>
    `,
    }),

    donationReceived: (donorName, amount, campaignTitle) => ({
        subject: '💝 New Donation Received!',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #10b981;">New Donation Received! 💝</h1>
        <p>Great news! You've received a new donation for your campaign "<strong>${campaignTitle}</strong>".</p>
        <div style="background-color: #d1fae5; padding: 16px; border-left: 4px solid #10b981; margin: 16px 0;">
          <p style="margin: 0; font-size: 18px;"><strong>Donation Amount: Rs ${amount.toLocaleString()}</strong></p>
          <p style="margin: 8px 0 0 0;">From: ${donorName}</p>
        </div>
        <p>Thank you for your hard work in creating this campaign!</p>
        <a href="http://localhost:8080/dashboard" style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">
          View Dashboard
        </a>
        <p style="margin-top: 32px; color: #666; font-size: 14px;">
          Keep up the great work!<br>
          The FundFlow Team
        </p>
      </div>
    `,
    }),

    donationReceipt: (donorName, amount, campaignTitle, transactionId) => ({
        subject: '🧾 Donation Receipt - Thank You!',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">Thank You for Your Donation! 🙏</h1>
        <p>Hi ${donorName},</p>
        <p>Thank you for supporting "<strong>${campaignTitle}</strong>" on FundFlow!</p>
        <div style="background-color: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 0;"><strong>Donation Receipt</strong></p>
          <p style="margin: 8px 0 0 0;">Amount: <strong>Rs ${amount.toLocaleString()}</strong></p>
          <p style="margin: 4px 0 0 0;">Campaign: ${campaignTitle}</p>
          <p style="margin: 4px 0 0 0;">Transaction ID: ${transactionId}</p>
          <p style="margin: 4px 0 0 0;">Date: ${new Date().toLocaleDateString()}</p>
        </div>
        <p>Your contribution makes a real difference. Thank you for helping bring creative ideas to life!</p>
        <a href="http://localhost:8080/donations" style="display: inline-block; padding: 12px 24px; background-color: #6366f1; color: white; text-decoration: none; border-radius: 8px; margin-top: 16px;">
          View My Donations
        </a>
        <p style="margin-top: 32px; color: #666; font-size: 14px;">
          With gratitude,<br>
          The FundFlow Team
        </p>
      </div>
    `,
    }),
};

// Send email function
const sendEmail = async (to, template, ...args) => {
    // Skip if email not configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('Email not configured, skipping:', template);
        return { success: false, message: 'Email not configured' };
    }

    try {
        const transporter = createTransporter();
        const emailContent = emailTemplates[template](...args);

        const info = await transporter.sendMail({
            from: `"FundFlow" <${process.env.EMAIL_USER}>`,
            to,
            subject: emailContent.subject,
            html: emailContent.html,
        });

        console.log('Email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email error:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendEmail,
    emailTemplates,
};
