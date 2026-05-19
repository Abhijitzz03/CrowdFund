import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generateGiftCardCode = (prefix = 'CF') => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = prefix + '-';
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (i < 3) code += '-';
  }
  return code;
};

export const getRewardTierForAmount = (amount) => {
  if (amount >= 5000) return 'platinum';
  if (amount >= 2000) return 'gold';
  if (amount >= 500) return 'silver';
  return 'bronze';
};

export const getGiftForTier = (tier) => {
  const gifts = {
    bronze: { type: 'digital', value: 100, description: '₹100 CrowdFund Gift Card' },
    silver: { type: 'gift_card', value: 300, description: '₹300 Amazon Gift Card' },
    gold: { type: 'gift_card', value: 750, description: '₹750 Flipkart Gift Card' },
    platinum: { type: 'experience', value: 2000, description: '₹2000 Premium Experience Voucher' }
  };
  return gifts[tier] || gifts.bronze;
};

// Email transporter (demo - logs to console if not configured)
const createTransporter = () => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS && 
      process.env.EMAIL_USER !== 'your@gmail.com') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
  }
  return null;
};

export const sendOTPEmail = async (email, otp, name) => {
  console.log(`📧 OTP for ${email}: ${otp}`); // Always log for demo
  const transporter = createTransporter();
  if (!transporter) return { success: true, demo: true };

  try {
    await transporter.sendMail({
      from: `"CrowdFund" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your CrowdFund OTP - Verify Your Account',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 40px; border-radius: 12px;">
          <h1 style="color: #f97316; font-size: 28px;">CrowdFund</h1>
          <h2>Hello ${name}! 👋</h2>
          <p>Your OTP for verification is:</p>
          <div style="background: #f97316; color: #fff; font-size: 36px; font-weight: bold; text-align: center; padding: 20px; border-radius: 8px; letter-spacing: 8px; margin: 20px 0;">
            ${otp}
          </div>
          <p>This OTP expires in <strong>10 minutes</strong>.</p>
          <p style="color: #666;">If you didn't request this, please ignore this email.</p>
        </div>
      `
    });
    return { success: true };
  } catch (err) {
    console.error('Email error:', err);
    return { success: false, error: err.message };
  }
};

export const sendGiftCardEmail = async (email, name, giftCard) => {
  console.log(`🎁 Gift Card for ${email}: ${giftCard.code} - ${giftCard.description}`);
  const transporter = createTransporter();
  if (!transporter) return { success: true, demo: true };

  try {
    await transporter.sendMail({
      from: `"CrowdFund Rewards" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🎁 You earned a reward! Your Gift Card is here',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 40px; border-radius: 12px;">
          <h1 style="color: #f97316;">🎉 Congratulations ${name}!</h1>
          <p>Thank you for your generous donation. You've earned a reward!</p>
          <div style="background: linear-gradient(135deg, #f97316, #ea580c); border-radius: 12px; padding: 30px; text-align: center; margin: 20px 0;">
            <p style="font-size: 18px; margin: 0;">${giftCard.description}</p>
            <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px; margin: 15px 0;">${giftCard.code}</p>
            <p style="font-size: 14px; opacity: 0.8;">Reward Tier: ${giftCard.tier?.toUpperCase()}</p>
          </div>
          <p style="color: #666;">Thank you for supporting campaigns on CrowdFund!</p>
        </div>
      `
    });
    return { success: true };
  } catch (err) {
    console.error('Gift card email error:', err);
    return { success: false };
  }
};
