const nodemailer = require('nodemailer');

const isEmailConfigured = () => {
  return process.env.SMTP_USER && process.env.SMTP_USER !== 'your_email@gmail.com';
};

const getTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const sendComplaintCreatedEmail = async (email, name, complaintId, title) => {
  if (!isEmailConfigured()) return;
  try {
    await getTransporter().sendMail({
      from: process.env.SMTP_FROM || 'noreply@triageai.gov.in',
      to: email,
      subject: 'Complaint Registered Successfully',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #000;">
          <div style="background-color: #000; color: #fff; padding: 20px;">
            <h2 style="margin: 0;">TriageAI - Government Grievance Portal</h2>
          </div>
          <div style="padding: 30px;">
            <p>Dear ${name},</p>
            <p>Your complaint has been registered successfully.</p>
            <div style="background-color: #f5f5f5; padding: 15px; margin: 20px 0; border-left: 4px solid #000;">
              <p style="margin: 5px 0;"><strong>Complaint ID:</strong> ${complaintId}</p>
              <p style="margin: 5px 0;"><strong>Title:</strong> ${title}</p>
            </div>
            <p>You can track the status of your complaint by logging into your account.</p>
            <p style="margin-top: 30px;">Regards,<br><strong>TriageAI Team</strong></p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Email send error:', error.message);
  }
};

const sendStatusUpdateEmail = async (email, name, complaintId, title, status) => {
  if (!isEmailConfigured()) return;
  try {
    await getTransporter().sendMail({
      from: process.env.SMTP_FROM || 'noreply@triageai.gov.in',
      to: email,
      subject: `Complaint Status Updated - ${status}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #000;">
          <div style="background-color: #000; color: #fff; padding: 20px;">
            <h2 style="margin: 0;">TriageAI - Status Update</h2>
          </div>
          <div style="padding: 30px;">
            <p>Dear ${name},</p>
            <p>The status of your complaint has been updated to <strong>${status}</strong>.</p>
            <div style="background-color: #f5f5f5; padding: 15px; margin: 20px 0; border-left: 4px solid #000;">
              <p style="margin: 5px 0;"><strong>Complaint ID:</strong> ${complaintId}</p>
              <p style="margin: 5px 0;"><strong>Title:</strong> ${title}</p>
              <p style="margin: 5px 0;"><strong>New Status:</strong> ${status}</p>
            </div>
            <p style="margin-top: 30px;">Regards,<br><strong>TriageAI Team</strong></p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Email send error:', error.message);
  }
};

const sendEscalationEmail = async (email, name, complaintId, title, level) => {
  if (!isEmailConfigured()) return;
  try {
    await getTransporter().sendMail({
      from: process.env.SMTP_FROM || 'noreply@triageai.gov.in',
      to: email,
      subject: `URGENT: Complaint Escalated - Level ${level}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #D32F2F;">
          <div style="background-color: #D32F2F; color: #fff; padding: 20px;">
            <h2 style="margin: 0;">⚠️ ESCALATION ALERT</h2>
          </div>
          <div style="padding: 30px;">
            <p>Dear ${name},</p>
            <p><strong>A complaint has been escalated due to SLA breach.</strong></p>
            <div style="background-color: #ffebee; padding: 15px; margin: 20px 0; border-left: 4px solid #D32F2F;">
              <p style="margin: 5px 0;"><strong>Complaint ID:</strong> ${complaintId}</p>
              <p style="margin: 5px 0;"><strong>Title:</strong> ${title}</p>
              <p style="margin: 5px 0;"><strong>Escalation Level:</strong> ${level}</p>
            </div>
            <p>Immediate action required.</p>
            <p style="margin-top: 30px;">Regards,<br><strong>TriageAI System</strong></p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Email send error:', error.message);
  }
};

module.exports = { sendComplaintCreatedEmail, sendStatusUpdateEmail, sendEscalationEmail };
