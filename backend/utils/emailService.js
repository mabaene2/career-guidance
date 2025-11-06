const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email verification
const sendEmailVerification = async (email, verificationToken) => {
  try {
    const transporter = createTransporter();

    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Verify Your Email - Career Guidance Platform',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Career Guidance Platform!</h2>
          <p>Please verify your email address to complete your registration.</p>
          <a href="${verificationUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">Verify Email</a>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p>${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create an account, please ignore this email.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Email verification sent to:', email);
  } catch (error) {
    console.error('Error sending email verification:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordReset = async (email, resetToken) => {
  try {
    const transporter = createTransporter();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Reset Your Password - Career Guidance Platform',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>You requested a password reset for your Career Guidance Platform account.</p>
          <a href="${resetUrl}" style="background-color: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">Reset Password</a>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p>${resetUrl}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this reset, please ignore this email.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent to:', email);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

// Send admission result notification
const sendAdmissionResult = async (email, studentName, courseName, institutionName, status) => {
  try {
    const transporter = createTransporter();

    const statusText = status === 'admitted' ? 'Congratulations!' : 'We regret to inform you';
    const statusColor = status === 'admitted' ? '#28a745' : '#dc3545';

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Admission Result - ${courseName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: ${statusColor};">${statusText}</h2>
          <p>Dear ${studentName},</p>
          <p>Your application for <strong>${courseName}</strong> at <strong>${institutionName}</strong> has been reviewed.</p>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3>Application Status: <span style="color: ${statusColor};">${status.toUpperCase()}</span></h3>
          </div>
          ${status === 'admitted' ?
            '<p>Please log in to your account to complete the admission process and select your preferred course.</p>' :
            '<p>We encourage you to apply for other courses that match your qualifications.</p>'
          }
          <p>Best regards,<br>Career Guidance Platform Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Admission result email sent to:', email);
  } catch (error) {
    console.error('Error sending admission result email:', error);
    throw error;
  }
};

// Send job application notification
const sendJobApplicationNotification = async (email, applicantName, jobTitle, companyName) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `New Job Application - ${jobTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>New Job Application Received</h2>
          <p>Dear Hiring Team,</p>
          <p>You have received a new application for the position: <strong>${jobTitle}</strong></p>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Applicant:</strong> ${applicantName}</p>
            <p><strong>Position:</strong> ${jobTitle}</p>
            <p><strong>Company:</strong> ${companyName}</p>
          </div>
          <p>Please log in to your dashboard to review the application and applicant's details.</p>
          <p>Best regards,<br>Career Guidance Platform</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Job application notification sent to:', email);
  } catch (error) {
    console.error('Error sending job application notification:', error);
    throw error;
  }
};

// Send interview invitation
const sendInterviewInvitation = async (email, studentName, jobTitle, companyName, interviewDate, interviewType) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `Interview Invitation - ${jobTitle} at ${companyName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Interview Invitation</h2>
          <p>Dear ${studentName},</p>
          <p>Congratulations! You have been shortlisted for an interview.</p>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3>Interview Details:</h3>
            <p><strong>Position:</strong> ${jobTitle}</p>
            <p><strong>Company:</strong> ${companyName}</p>
            <p><strong>Date & Time:</strong> ${new Date(interviewDate).toLocaleString()}</p>
            <p><strong>Type:</strong> ${interviewType}</p>
          </div>
          <p>Please prepare for your interview and check your email for any additional instructions.</p>
          <p>Best regards,<br>${companyName} Hiring Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Interview invitation sent to:', email);
  } catch (error) {
    console.error('Error sending interview invitation:', error);
    throw error;
  }
};

module.exports = {
  sendEmailVerification,
  sendPasswordReset,
  sendAdmissionResult,
  sendJobApplicationNotification,
  sendInterviewInvitation
};
