USE whatsapp_dms;

INSERT INTO customers (customer_code, name, mobile_number, email, gst_number, pan_number, company_name, address, status)
VALUES
  ('CUST-1001', 'John Doe', '919876543210', 'john@abctraders.com', '27AABCU9603R1ZM', 'AABCU9603R', 'ABC Traders Pvt Ltd', '12 MG Road, Mumbai, MH', 'Active'),
  ('CUST-1002', 'Priya Sharma', '919123456789', 'priya@sharmabakes.in', '29AADCS1234F1Z5', 'AADCS1234F', 'Sharma Bakes LLP', '45 Indiranagar, Bengaluru, KA', 'Active'),
  ('CUST-1003', 'Rahul Verma', '919988776655', 'rahul@vermalogistics.com', NULL, 'ABCPV4321K', 'Verma Logistics', '88 Sector 18, Noida, UP', 'Inactive')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO services (service_name, description, faqs, required_documents, processing_time, charges, status)
VALUES
  (
    'GST Registration',
    'Complete assistance with new GSTIN registration for businesses and proprietors.',
    JSON_ARRAY(
      JSON_OBJECT('question', 'How long does GST registration take?', 'answer', 'Usually 5 to 7 working days after document submission.'),
      JSON_OBJECT('question', 'Is physical verification required?', 'answer', 'Only if Aadhaar authentication is not completed or flagged by the department.')
    ),
    JSON_ARRAY('PAN Card', 'Aadhaar Card', 'Bank Statement', 'Address Proof / Electricity Bill'),
    '5-7 working days',
    'INR 1,500',
    'Active'
  ),
  (
    'GST Return Filing',
    'Monthly and quarterly GSTR-1, GSTR-3B, and annual GSTR-9 return preparation and filing.',
    JSON_ARRAY(
      JSON_OBJECT('question', 'When is GSTR-3B due?', 'answer', 'Typically by the 20th of the following month for monthly filers.')
    ),
    JSON_ARRAY('Sales Register', 'Purchase Invoices', 'Bank Statement'),
    '2-3 working days',
    'INR 1,000 / month',
    'Active'
  ),
  (
    'Income Tax Return',
    'ITR filing for individuals, freelancers, and companies with tax optimization review.',
    JSON_ARRAY(
      JSON_OBJECT('question', 'Which ITR form do I need?', 'answer', 'It depends on your income sources (salary, business, capital gains). Our team selects the right form.')
    ),
    JSON_ARRAY('PAN Card', 'Form 16 / Salary Report', 'Bank Statement', 'AIS / 26AS'),
    '2-4 working days',
    'INR 1,200 onwards',
    'Active'
  ),
  (
    'Audit',
    'Statutory audit, tax audit, and financial statement certification.',
    JSON_ARRAY(
      JSON_OBJECT('question', 'What is included in the audit package?', 'answer', 'Audit Report, Balance Sheet, Profit & Loss, and Cash Flow statements.')
    ),
    JSON_ARRAY('Trial Balance', 'Bank Statements', 'GST Returns', 'Previous Audit Report'),
    '10-15 working days',
    'INR 15,000 onwards',
    'Active'
  ),
  (
    'Company Registration',
    'Private Limited, LLP, or OPC incorporation with MCA.',
    JSON_ARRAY(
      JSON_OBJECT('question', 'How many directors are needed for Pvt Ltd?', 'answer', 'Minimum 2 directors and 2 shareholders.')
    ),
    JSON_ARRAY('Director PAN', 'Director Aadhaar', 'Registered Office Proof', 'NOC'),
    '7-10 working days',
    'INR 7,500 + govt fees',
    'Active'
  ),
  (
    'ROC Compliance',
    'Annual ROC filings (AOC-4, MGT-7) and board resolution compliance.',
    JSON_ARRAY(),
    JSON_ARRAY('Balance Sheet', 'Audit Report', 'Director KYC'),
    '3-5 working days',
    'INR 4,000 / year',
    'Active'
  ),
  (
    'Accounting',
    'Monthly bookkeeping, ledger reconciliation, and financial reporting.',
    JSON_ARRAY(),
    JSON_ARRAY('Bank Statements', 'Invoices', 'Expense Bills'),
    'Ongoing monthly',
    'INR 3,500 / month',
    'Active'
  ),
  (
    'Payroll',
    'Monthly salary processing, payslips, PF/ESI, and TDS compliance.',
    JSON_ARRAY(),
    JSON_ARRAY('Employee Attendance', 'Salary Structure', 'PAN Details'),
    'Monthly cycle',
    'INR 2,500 / month',
    'Active'
  )
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO whatsapp_templates (template_name, category, language, body, status)
VALUES
  ('document_uploaded_alert', 'UTILITY', 'en_US', 'Hello {{1}}, your new document "{{2}}" has been uploaded to your vault. Reply "Hi" anytime to download it.', 'Approved'),
  ('document_expiry_reminder', 'UTILITY', 'en_US', 'Reminder {{1}}: Your document "{{2}}" is expiring on {{3}}. Please contact ABC Consultants for renewal.', 'Approved'),
  ('filing_completed_notice', 'UTILITY', 'en_US', 'Good news {{1}}! Your {{2}} filing is completed. Reply to download your acknowledgement PDF.', 'Approved'),
  ('otp_verification', 'AUTHENTICATION', 'en_US', 'Your ABC Consultants verification OTP is {{1}}. Valid for {{2}} minutes.', 'Approved')
ON DUPLICATE KEY UPDATE body = VALUES(body);
