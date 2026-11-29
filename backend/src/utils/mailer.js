/**
 * Campus Connect Email Dispatch Service
 * Handles sending automated credentials and notifications to students, alumni and college admins.
 * Supports both individual College SMTP settings and global environment SMTP fallback.
 */

const nodemailer = require("nodemailer");

const getTransporter = (emailSettings, collegeName) => {
  // Check college-specific custom SMTP first
  if (emailSettings && emailSettings.smtpUser && emailSettings.smtpPass) {
    return {
      transporter: nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
          user: emailSettings.smtpUser.trim(),
          pass: emailSettings.smtpPass.replace(/\s+/g, ""),
        },
      }),
      from: `"${emailSettings.senderName || collegeName || 'Campus Connect'}" <${emailSettings.smtpUser.trim()}>`,
    };
  }

  // Fallback to global process.env SMTP
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    return {
      transporter: nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER.trim(),
          pass: process.env.SMTP_PASS.replace(/\s+/g, ""),
        },
      }),
      from: `"${collegeName || 'Campus Connect'}" <${process.env.SMTP_USER.trim()}>`,
    };
  }

  return null;
};

exports.sendStudentCredentialsEmail = async ({ email, name, tempPassword, collegeName, collegeCode, emailSettings }) => {
  try {
    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    
    console.log(`\n=============================================================`);
    console.log(`📧 [EMAIL DISPATCHED] Student Account Auto-Provisioned`);
    console.log(`To: ${email} (${name})`);
    console.log(`Institution: ${collegeName || collegeCode}`);
    console.log(`Temporary Password: ${tempPassword}`);
    console.log(`Login URL: ${portalUrl}/login?role=student`);
    console.log(`Action Required: Student can log in with temporary password.`);
    console.log(`=============================================================\n`);

    const mailClient = getTransporter(emailSettings, collegeName);
    if (mailClient) {
      try {
        await mailClient.transporter.sendMail({
          from: mailClient.from,
          to: email,
          subject: `Your ${collegeName || 'College'} Student Portal Login Credentials`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
              <h2 style="color: #1e3a8a; margin-top: 0;">Welcome to Campus Connect</h2>
              <p>Hello <strong>${name}</strong>,</p>
              <p>Your college administration at <strong>${collegeName || collegeCode}</strong> has activated your verified student account.</p>
              <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 13px; color: #475569;"><strong>Official Email:</strong> ${email}</p>
                <p style="margin: 0; font-size: 13px; color: #475569;"><strong>Temporary Password:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-weight: bold; color: #0f172a;">${tempPassword}</code></p>
              </div>
              <p style="font-size: 13px; color: #64748b;">You can log in and explore campus updates, internships, alumni connections, and events.</p>
              <a href="${portalUrl}/login?role=student" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; margin-top: 10px;">Log In to Student Portal</a>
            </div>
          `,
        });
        console.log(`✅ [EMAIL SENT SUCCESSFULLY] Delivered to ${email}`);
      } catch (smtpErr) {
        console.warn(`[EMAIL NOTICE] SMTP delivery failed (${smtpErr.message}). Credential logged in terminal.`);
      }
    }

    return true;
  } catch (err) {
    console.error("Error in sendStudentCredentialsEmail:", err);
    return false;
  }
};

exports.sendAlumniCredentialsEmail = async ({ email, name, tempPassword, collegeName, collegeCode, passingYear, emailSettings }) => {
  try {
    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    
    console.log(`\n=============================================================`);
    console.log(`🎓 [EMAIL DISPATCHED] Alumni Account Auto-Provisioned`);
    console.log(`To: ${email} (${name})`);
    console.log(`Institution: ${collegeName || collegeCode}`);
    console.log(`Class of: ${passingYear || "Alumni"}`);
    console.log(`Temporary Password: ${tempPassword}`);
    console.log(`Login URL: ${portalUrl}/login?role=alumni`);
    console.log(`=============================================================\n`);

    const mailClient = getTransporter(emailSettings, collegeName);
    if (mailClient) {
      try {
        await mailClient.transporter.sendMail({
          from: mailClient.from,
          to: email,
          subject: `Welcome to ${collegeName || 'College'} Official Alumni Community`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
              <h2 style="color: #4338ca; margin-top: 0;">Welcome to Your Alumni Network</h2>
              <p>Hello <strong>${name}</strong>,</p>
              <p>Your alma mater <strong>${collegeName || collegeCode}</strong> has activated your verified alumni membership on Campus Connect.</p>
              <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 16px; margin: 20px 0;">
                <p style="margin: 0 0 8px 0; font-size: 13px; color: #475569;"><strong>Email:</strong> ${email}</p>
                <p style="margin: 0; font-size: 13px; color: #475569;"><strong>Temporary Password:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-weight: bold; color: #0f172a;">${tempPassword}</code></p>
              </div>
              <p style="font-size: 13px; color: #64748b;">You can share job openings, mentor students, and connect with fellow alumni.</p>
              <a href="${portalUrl}/login?role=alumni" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; margin-top: 10px;">Log In to Alumni Portal</a>
            </div>
          `,
        });
        console.log(`✅ [EMAIL SENT SUCCESSFULLY] Delivered to ${email}`);
      } catch (smtpErr) {
        console.warn(`[EMAIL NOTICE] SMTP delivery failed (${smtpErr.message}).`);
      }
    }

    return true;
  } catch (err) {
    console.error("Error in sendAlumniCredentialsEmail:", err);
    return false;
  }
};

exports.sendStatusUpdateEmail = async ({ email, name, role, status, collegeName, collegeCode, rejectionReason, emailSettings }) => {
  try {
    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const isApproved = status === "approved";
    const roleTitle = role === "alumni" ? "Alumni" : "Student";
    
    console.log(`\n=============================================================`);
    console.log(`📢 [STATUS UPDATE EMAIL] ${roleTitle} Account Verification: ${status.toUpperCase()}`);
    console.log(`To: ${email} (${name})`);
    console.log(`Role: ${roleTitle}`);
    console.log(`Institution: ${collegeName || collegeCode}`);
    console.log(`Status: ${status.toUpperCase()}`);
    console.log(`=============================================================\n`);

    const mailClient = getTransporter(emailSettings, collegeName);
    if (mailClient) {
      try {
        const subject = isApproved
          ? `🎉 Account Approved - Welcome to ${collegeName || 'Campus Connect'}`
          : `Registration Status Update - ${collegeName || 'Campus Connect'}`;

        const html = isApproved ? `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <h2 style="color: #16a34a; margin-top: 0;">🎉 Registration Approved!</h2>
            <p>Hello <strong>${name}</strong>,</p>
            <p>Great news! Your <strong>${roleTitle}</strong> registration request for <strong>${collegeName || collegeCode}</strong> has been officially approved by the campus administration.</p>
            <p>You can now log in, access your dashboard, connect with your college network, view job postings, and interact with the campus community.</p>
            <a href="${portalUrl}/login?role=${role}" style="display: inline-block; background-color: #16a34a; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; margin-top: 10px;">Log In to Your ${roleTitle} Account</a>
          </div>
        ` : `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <h2 style="color: #dc2626; margin-top: 0;">Registration Status Update</h2>
            <p>Hello <strong>${name}</strong>,</p>
            <p>Your registration request for <strong>${collegeName || collegeCode}</strong> was not approved by the administration.</p>
            ${rejectionReason ? `<p style="background: #fef2f2; border: 1px solid #fecaca; padding: 10px; border-radius: 6px; color: #991b1b;"><strong>Reason:</strong> ${rejectionReason}</p>` : ''}
            <p>If you believe this is an error or need further assistance, please contact your campus administrator or academic department.</p>
          </div>
        `;

        await mailClient.transporter.sendMail({
          from: mailClient.from,
          to: email,
          subject,
          html,
        });
        console.log(`✅ [EMAIL SENT SUCCESSFULLY] Delivered to ${email}`);
      } catch (smtpErr) {
        console.warn(`[EMAIL NOTICE] SMTP delivery failed (${smtpErr.message}).`);
      }
    }

    return true;
  } catch (err) {
    console.error("Error in sendStatusUpdateEmail:", err);
    return false;
  }
};

exports.sendTestEmailDirect = async ({ smtpUser, smtpPass, senderName, targetEmail, collegeName }) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: smtpUser.trim(),
      pass: smtpPass.replace(/\s+/g, ""),
    },
  });

  const info = await transporter.sendMail({
    from: `"${senderName || collegeName || 'Campus Connect Official'}" <${smtpUser.trim()}>`,
    to: targetEmail.trim(),
    subject: `Test Verification Email - ${collegeName || 'Campus Connect'}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 540px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
        <h2 style="color: #2563eb; margin-top: 0;">🎉 Email Integration Connected Successfully!</h2>
        <p>Hello,</p>
        <p>This is a test notification confirming that <strong>${collegeName || 'your college'}</strong> has successfully connected its official email service with Campus Connect.</p>
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 14px; margin: 16px 0; color: #166534; font-size: 13px;">
          ✓ Student and Alumni login credentials emails will now be delivered directly to their inbox automatically!
        </div>
        <p style="font-size: 12px; color: #64748b; margin-top: 20px;">Sent via Campus Connect Official Notification Gateway.</p>
      </div>
    `,
  });

  return info;
};

exports.sendAlumniDriveNotificationEmail = async ({
  adminEmail,
  alumniName,
  alumniEmail,
  alumniCompany,
  alumniPhone,
  driveTitle,
  driveType,
  workMode,
  stipendOrSalary,
  description,
  referralNotes,
  collegeName,
  collegeCode,
  emailSettings,
}) => {
  try {
    const portalUrl = process.env.CLIENT_URL || "http://localhost:5173";

    console.log(`\n=============================================================`);
    console.log(`💼 [ALUMNI DRIVE NOTIFICATION] On-Campus Drive / Requirement Submitted`);
    console.log(`To Admin: ${adminEmail}`);
    console.log(`From Alumnus: ${alumniName} (${alumniEmail})`);
    console.log(`Company: ${alumniCompany || 'Organization'}`);
    console.log(`Contact Phone: ${alumniPhone || 'Not specified'}`);
    console.log(`Opportunity: ${driveTitle} [${driveType}]`);
    console.log(`Stipend/Salary: ${stipendOrSalary || 'Competitive'}`);
    console.log(`Institution: ${collegeName || collegeCode}`);
    console.log(`=============================================================\n`);

    const mailClient = getTransporter(emailSettings, collegeName);
    if (mailClient && adminEmail) {
      try {
        const subject = `📢 New On-Campus Drive / Requirement from Alumnus: ${alumniName} (${alumniCompany || driveTitle})`;
        const html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <div style="background: #2563eb; color: #ffffff; padding: 16px 20px; border-radius: 8px; margin-bottom: 20px;">
              <h2 style="margin: 0; font-size: 20px;">🎓 Campus Recruitment & Hiring Requirement</h2>
              <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Submitted by verified Alumnus for ${collegeName || collegeCode}</p>
            </div>

            <p style="font-size: 14px; color: #334155;">Hello Campus Placement & Administration Team,</p>
            <p style="font-size: 14px; color: #334155;">A verified alumnus from your institution has submitted an <strong>On-Campus Hiring Drive / Referral Requirement</strong> for your students.</p>

            <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 0; color: #64748b; font-weight: bold; width: 35%;">Alumnus Name:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: bold;">${alumniName}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Alumni Email:</td>
                <td style="padding: 8px 0; color: #2563eb;"><a href="mailto:${alumniEmail}">${alumniEmail}</a></td>
              </tr>
              ${alumniPhone ? `
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Contact Phone:</td>
                <td style="padding: 8px 0; color: #0f172a;"><a href="tel:${alumniPhone}">${alumniPhone}</a></td>
              </tr>` : ''}
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Hiring Company:</td>
                <td style="padding: 8px 0; color: #0f172a;">${alumniCompany || 'Organization'}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Drive / Role Title:</td>
                <td style="padding: 8px 0; color: #0f172a; font-weight: bold;">${driveTitle}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Type & Work Mode:</td>
                <td style="padding: 8px 0; color: #0f172a;">${driveType} • ${workMode || 'Remote'}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Salary / Stipend:</td>
                <td style="padding: 8px 0; color: #16a34a; font-weight: bold;">${stipendOrSalary || 'Competitive'}</td>
              </tr>
            </table>

            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin: 16px 0;">
              <h4 style="margin: 0 0 6px; font-size: 13px; color: #334155;">Job Description & Requirements:</h4>
              <p style="margin: 0; font-size: 12px; color: #475569; line-height: 1.5; white-space: pre-line;">${description}</p>
            </div>

            ${referralNotes ? `
            <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 14px; margin: 16px 0;">
              <h4 style="margin: 0 0 6px; font-size: 13px; color: #1e40af;">Referral / Coordination Notes:</h4>
              <p style="margin: 0; font-size: 12px; color: #1e3a8a; line-height: 1.5;">${referralNotes}</p>
            </div>` : ''}

            <div style="margin-top: 24px; text-align: center;">
              <a href="${portalUrl}/college/${collegeCode}/admin" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 13px;">Review in College Admin Panel →</a>
            </div>

            <p style="font-size: 11px; color: #94a3b8; margin-top: 24px; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 14px;">
              Sent via Campus Connect Official Notification Gateway for ${collegeName || collegeCode}.
            </p>
          </div>
        `;

        await mailClient.transporter.sendMail({
          from: mailClient.from,
          to: adminEmail,
          subject,
          html,
        });
        console.log(`✅ [EMAIL SENT SUCCESSFULLY] On-campus drive notice delivered to ${adminEmail}`);
      } catch (smtpErr) {
        console.warn(`[EMAIL NOTICE] SMTP delivery failed (${smtpErr.message}).`);
      }
    }

    return true;
  } catch (err) {
    console.error("Error in sendAlumniDriveNotificationEmail:", err);
    return false;
  }
};
