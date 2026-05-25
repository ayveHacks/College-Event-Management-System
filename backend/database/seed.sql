-- ============================================================
-- College Event Management System — Seed Data
-- Run AFTER schema.sql
-- Passwords shown in comments; stored as bcrypt hashes below
-- Plain passwords: Admin123!, Organizer1!, Student@1 etc.
-- ============================================================

USE event_management;

-- ============================================================
-- ADMIN (password: Admin@123)
-- bcrypt hash generated externally
-- ============================================================
INSERT INTO admin (name, email, password, role) VALUES
('Super Admin', 'admin@college.edu',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin');

-- ============================================================
-- VENUES
-- ============================================================
INSERT INTO venue (venue_name, location, capacity, has_projector) VALUES
('Main Auditorium',   'Block A, Ground Floor', 500, TRUE),
('Seminar Hall 101',  'Block B, First Floor',  120, TRUE),
('Open Air Theatre',  'Campus Ground',         800, FALSE);

-- ============================================================
-- ORGANIZERS (password: Organizer@1)
-- bcrypt hash generated externally
-- ============================================================
INSERT INTO organizer (organizer_name, email, password, role, contact, department_association) VALUES
('Dr. Rajan Mehta',   'rajan.mehta@college.edu',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'Faculty', '9876543210', 'Computer Science'),

('Priya Sharma',      'priya.sharma@college.edu',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'Student Coordinator', '9988776655', 'Information Technology');

-- ============================================================
-- EVENTS
-- ============================================================
INSERT INTO event (event_name, event_date, event_type, capacity, description, registration_fee, event_status, venue_id, organizer_id) VALUES
('Tech Symposium 2024',
 '2024-11-15 09:00:00', 'Technical', 300,
 'Annual technical symposium featuring paper presentations, coding contests, and guest lectures from industry experts.',
 200.00, 'Completed', 1, 1),

('National Level Hackathon',
 '2024-12-20 08:00:00', 'Workshop', 150,
 '36-hour hackathon with themes in AI, FinTech, and HealthTech. Open to all engineering students.',
 500.00, 'Upcoming', 2, 2),

('AI & ML Workshop',
 '2024-11-30 10:00:00', 'Seminar', 100,
 'Hands-on workshop on Machine Learning with Python, covering scikit-learn, TensorFlow and real-world datasets.',
 150.00, 'Upcoming', 2, 1);

-- ============================================================
-- STUDENTS (password: Student@1)
-- bcrypt hash generated externally
-- ============================================================
INSERT INTO student (name, email, phone, department, year, college_id_number, password, role) VALUES
('Ayush Verma',       'ayush.verma@student.edu',
 '9876501234', 'Computer Science', 3, 'CS2021003',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student'),

('Sneha Patel',       'sneha.patel@student.edu',
 '9876502345', 'Information Technology', 2, 'IT2022015',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student'),

('Rohan Gupta',       'rohan.gupta@student.edu',
 '9876503456', 'Electronics', 4, 'EC2020022',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student'),

('Kavita Singh',      'kavita.singh@student.edu',
 '9876504567', 'Mechanical', 3, 'ME2021010',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Student');

-- ============================================================
-- REGISTRATIONS
-- ============================================================
INSERT INTO registration (registration_date, status, student_id, event_id) VALUES
('2024-11-01 10:00:00', 'Confirmed', 1, 1),  -- Ayush at Tech Symposium
('2024-11-02 11:00:00', 'Confirmed', 2, 1),  -- Sneha at Tech Symposium
('2024-11-05 09:30:00', 'Confirmed', 3, 1),  -- Rohan at Tech Symposium
('2024-12-01 08:00:00', 'Pending',   1, 2),  -- Ayush at Hackathon
('2024-12-01 09:00:00', 'Pending',   4, 2),  -- Kavita at Hackathon
('2024-11-20 10:00:00', 'Confirmed', 2, 3),  -- Sneha at AI Workshop
('2024-11-21 11:00:00', 'Confirmed', 3, 3);  -- Rohan at AI Workshop

-- ============================================================
-- PARTICIPANTS (for Completed event: Tech Symposium)
-- ============================================================
INSERT INTO participant (participation_status, result, certificate_issued, registration_id) VALUES
('Participated', '1st Prize - Paper Presentation', TRUE,  1),  -- Ayush
('Participated', '2nd Prize - Coding Contest',     TRUE,  2),  -- Sneha
('Absent',       NULL,                             FALSE, 3);  -- Rohan

-- ============================================================
-- PAYMENTS
-- Note: Trigger will auto-set payment_status = 'Success'
-- ============================================================
INSERT INTO payment (amount, payment_mode, payment_date, transaction_reference, registration_id) VALUES
(200.00, 'UPI',         '2024-11-01 10:05:00', 'UPI20241101001', 1),
(200.00, 'Card',        '2024-11-02 11:10:00', 'CRD20241102002', 2),
(200.00, 'Net Banking', '2024-11-05 09:35:00', 'NB20241105003',  3),
(150.00, 'UPI',         '2024-11-20 10:05:00', 'UPI20241120006', 6),
(150.00, 'Cash',        '2024-11-21 11:05:00', 'CASH202411021', 7);

-- ============================================================
-- SPONSORS
-- ============================================================
INSERT INTO sponsor (company_name, sponsorship_type, sponsorship_amount, sponsorship_status, event_id) VALUES
('Infosys Limited',     'Title Sponsor',  100000.00, 'Confirmed',  1),
('Google India Pvt Ltd','Tech Partner',    50000.00, 'Confirmed',  2),
('Microsoft India',     'Co-Sponsor',      30000.00, 'Pending',    3);

-- ============================================================
-- FEEDBACK
-- ============================================================
INSERT INTO feedback (rating, comments, participant_id) VALUES
(5, 'Amazing event! Learned a lot from the expert talks. Well organized.', 1),
(4, 'Great event. The coding contest was challenging and fun!',            2);

-- ============================================================
-- CHATBOT KNOWLEDGE BASE  (Ayve — static FAQ entries)
-- INSERT IGNORE: re-running seed never duplicates rows.
-- {name} in response text is replaced at runtime by the
-- user's first name. Markdown bold/italic is supported.
-- ============================================================
INSERT IGNORE INTO chatbot_kb (intent, keywords, response, role_target, priority) VALUES

-- ── SHARED / ALL roles ────────────────────────────────────────
('greeting',
 'hi,hello,hey,namaste,hii,yo,greetings,good morning,good afternoon,good evening',
 'Hello {name}! 👋 I''m **Ayve**, your smart campus assistant.\n\nI can help you with events, registrations, venues, fees, certificates, and much more.\n\n💡 Tap a quick question below or just type anything!',
 'All', 1),

('what_can_you_do',
 'help,what can you do,commands,options,features,what do you know,capabilities',
 '**Here''s what I can do for you, {name}:** 🤖\n\n📅 Event info & upcoming schedule\n📝 Registration guidance\n💰 Fee & payment details\n📍 Venue information\n🏅 Certificates & achievements\n📊 Statistics & reports\n\nJust ask naturally or tap a quick question!',
 'All', 2),

('about_system',
 'what is this,about this system,what is college event,what is cems,about portal,about platform',
 '**College Event Management System** 🎓\n\nThis is your all-in-one campus event portal where you can:\n\n• **Browse & register** for technical, cultural, and sports events\n• **Track your registrations** and payment status\n• **Download certificates** after participating\n• **View event schedules** and venue details\n\nUse the sidebar to navigate between sections!',
 'All', 3),

('contact_support',
 'contact,support,help desk,admin contact,reach admin,email admin,phone,helpline',
 '**Need Support?** 📞\n\nFor technical issues or queries, please:\n\n• 📧 Email: **admin@college.edu**\n• 🏢 Visit the Admin Office (Block A, Room 101)\n• ⏰ Office hours: Mon–Fri, 9 AM – 5 PM\n\nFor event-specific questions, contact the event organizer directly from the event details page.',
 'All', 4),

-- ── STUDENT-specific ──────────────────────────────────────────
('how_to_register',
 'how to register,how do i register,register for event,sign up,join event,enroll,how register,registration process,steps to register',
 '**How to Register for an Event** 📝\n\n1️⃣ Go to **Events** from the sidebar\n2️⃣ Browse and click on the event you want\n3️⃣ Click **Register Now**\n4️⃣ Complete the **payment** (if fee > ₹0)\n5️⃣ Your registration will be **Pending** until Admin approves it\n6️⃣ Once **Confirmed**, you''re all set! ✅\n\n*Check your registrations anytime from the Registrations page.*',
 'Student', 5),

('payment_methods',
 'payment,how to pay,pay fee,payment method,upi,card,cash,net banking,payment mode,payment options',
 '**Supported Payment Methods** 💳\n\nWe accept the following payment modes:\n\n• 📱 **UPI** (Google Pay, PhonePe, Paytm)\n• 💳 **Debit / Credit Card**\n• 🏦 **Net Banking**\n• 💵 **Cash** (at Admin office)\n\nAll payments are processed securely. You''ll receive a transaction reference upon success.',
 'Student', 5),

('cancel_registration',
 'cancel registration,withdraw,cancel my registration,how to cancel,drop out,unregister',
 '**Cancellation Policy** ❌\n\nTo cancel a registration:\n\n1️⃣ Go to **My Registrations**\n2️⃣ Find the event and click **Cancel**\n\n⚠️ **Please note:**\n• Cancellations are only allowed before the event date\n• Refunds depend on the event''s cancellation policy\n• Contact Admin at **admin@college.edu** for refund requests',
 'Student', 5),

('certificate_info',
 'certificate,when will i get certificate,certificate issued,how to get certificate,download certificate,certificate process',
 '**About Certificates** 🏅\n\nCertificates are issued after the event is **Completed**:\n\n1. Admin marks participants as **Participated**\n2. Results and prizes are recorded\n3. Certificate status changes to ✅ **Issued**\n\nYou can check your certificate status from:\n• **My Registrations** → Participation tab\n• Or ask me: *"My certificates"*',
 'Student', 5),

('event_types',
 'event type,types of event,what kind of event,categories,technical event,cultural event,sports,seminar,workshop',
 '**Types of Events Available** 🎯\n\n• 💻 **Technical** — coding contests, hackathons, paper presentations\n• 🎭 **Cultural** — music, dance, drama, art competitions\n• ⚽ **Sports** — inter-college tournaments & games\n• 🛠️ **Workshop** — hands-on skill-building sessions\n• 🎤 **Seminar** — expert talks and knowledge sessions\n• 📦 **Other** — miscellaneous college events\n\nBrowse all events from the **Events** section!',
 'Student', 5),

('fee_refund',
 'refund,money back,get refund,refund policy,fee refund,will i get refund',
 '**Refund Policy** 💰\n\nRefunds are handled on a case-by-case basis:\n\n• ✅ Full refund if event is **Cancelled** by organizer\n• ⚠️ Partial/no refund if you cancel after registration\n• 📧 Contact **admin@college.edu** to initiate a refund request\n• ⏳ Refunds are processed within **5–7 working days**\n\nKeep your **Transaction Reference** handy when requesting a refund.',
 'Student', 5),

('registration_deadline',
 'deadline,last date,registration deadline,when does registration close,last day to register,cutoff',
 '**Registration Deadlines** ⏰\n\nEach event has its own registration window. Here''s what you need to know:\n\n• Check the **event details page** for the exact deadline\n• Registrations typically **close 1–2 days** before the event\n• Once closed, you cannot register even if seats are available\n\n💡 *Pro tip: Register early to secure your spot!* Register now from the **Events** page.',
 'Student', 5),

('my_profile',
 'my profile,edit profile,update profile,change name,change phone,student profile,my details',
 '**Your Student Profile** 👤\n\nTo view or update your profile:\n\n1️⃣ Click your **name/avatar** in the top-right\n2️⃣ Go to **Profile Settings**\n3️⃣ Update your name, phone, or department\n4️⃣ Click **Save Changes**\n\nYour email and College ID cannot be changed — contact Admin if needed.',
 'Student', 5),

('event_capacity',
 'seat,seats available,how many seats,capacity,is there space,full,event full',
 '**Event Seats & Capacity** 🪑\n\nEach event has a maximum capacity. You can check available seats on the **event details page**.\n\n• If an event is **full**, registration will be closed\n• Register early to avoid missing out!\n• Capacity is set by the organizer and cannot be exceeded\n\nWant to see upcoming events with available seats? Ask me: *"Show upcoming events"*',
 'Student', 6),

-- ── ORGANIZER-specific ────────────────────────────────────────
('how_to_create_event',
 'create event,add event,new event,how to create,host event,organize event,make event,event creation',
 '**How to Create an Event** 🎯\n\n1️⃣ Go to **Events** from your sidebar\n2️⃣ Click **+ Create New Event**\n3️⃣ Fill in: Event Name, Date, Type, Capacity, Fee\n4️⃣ Select a **Venue** (check availability first!)\n5️⃣ Add a **Description** and submit\n6️⃣ Admin will review and activate your event ✅\n\n*Need a venue? Ask me: "Free venues today"*',
 'Organizer', 5),

('venue_booking_process',
 'book venue,reserve venue,how to book hall,venue reservation,booking process,reserve hall',
 '**Venue Booking Process** 📍\n\nVenues are assigned by the **Admin** when creating your event:\n\n1️⃣ Check available venues: *"Free venues on [date]"*\n2️⃣ Select your preferred venue during event creation\n3️⃣ Admin approves and confirms the booking\n\n⚠️ **Note:** A venue cannot be booked by two events on the same date.\n\nNeed to check availability? Ask: *"Free venues on December 20"*',
 'Organizer', 5),

('registration_approval_process',
 'approve registration,confirm student,how approval works,pending students,registration management,approve student',
 '**Registration Approval Process** ✅\n\nAs an organizer, student registrations are managed by the **Admin**:\n\n• Students register → Status: **Pending**\n• Admin reviews and **Confirms** or **Cancels**\n• You can track registration counts from your dashboard\n\nTo see how many students have registered for your events, ask me: *"My event registrations"*',
 'Organizer', 5),

('organizer_capacity_management',
 'capacity,max seats,change capacity,increase capacity,event full organizer,manage seats',
 '**Managing Event Capacity** 🪑\n\nWhen creating or editing your event:\n\n• Set the **max capacity** (total seats available)\n• Once full, registration automatically closes\n• To increase capacity, edit the event from your **Events** page\n\n💡 Set a realistic capacity based on your venue size. Ask: *"All venues"* to check venue capacities.',
 'Organizer', 5),

('sponsor_information',
 'sponsor,sponsorship,get sponsor,sponsorship status,add sponsor,company sponsor',
 '**Event Sponsorships** 🏢\n\nSponsors can be added to your events by the **Admin**. Types include:\n\n• 🥇 **Title Sponsor** — main funding partner\n• 🤝 **Co-Sponsor** — shared sponsorship\n• 💡 **Tech Partner** — technology & infrastructure\n\nTo request a sponsorship for your event, contact **Admin** at admin@college.edu with your event details and proposed sponsor information.',
 'Organizer', 5),

('organizer_event_status',
 'event status,my event status,upcoming organizer,completed event,cancelled event,ongoing event',
 '**Your Event Statuses Explained** 📊\n\n• 🟡 **Upcoming** — Event is scheduled, registrations open\n• 🟠 **Ongoing** — Event is currently happening\n• ✅ **Completed** — Event finished, results can be added\n• ❌ **Cancelled** — Event was called off\n\nStatus updates automatically based on the event date. You can also update it manually from the Events page.',
 'Organizer', 5),

-- ── ADMIN-specific ────────────────────────────────────────────
('system_overview',
 'overview,summary,dashboard summary,system status,stats,statistics,total overview',
 '**System Overview** 📊\n\nHere''s a quick summary of what you can track:\n\n• 👨‍🎓 **Students** — total registered students\n• 📅 **Events** — upcoming, ongoing, completed\n• 💰 **Revenue** — total payments collected\n• ⏳ **Pending** — registrations awaiting approval\n• 📍 **Venues** — registered campus venues\n• 👤 **Organizers** — faculty & coordinators\n\nAsk me about any specific metric!',
 'Admin', 5),

('manage_organizers_info',
 'manage organizer,add organizer,organizer management,new organizer,organizer list,organizer role',
 '**Managing Organizers** 👤\n\nAs Admin, you can:\n\n• **View** all organizers from the **Organizers** section\n• **Add** new organizers (Faculty/Student Coordinator/External)\n• **Edit** organizer details and department association\n• **Delete** organizers if needed\n\nOrganizers can create events and track registrations. Their role is set during account creation.',
 'Admin', 5),

('manage_students_info',
 'manage student,student management,add student,student list,view students,student role',
 '**Managing Students** 👨‍🎓\n\nFrom the **Students** section you can:\n\n• 📋 **View** all registered students with filters\n• ✏️ **Edit** student details (year, department, phone)\n• 🗑️ **Delete** student accounts if required\n• 📊 View department-wise and year-wise breakdowns\n\nStudents self-register via the signup page. Ask me: *"How many students?"* for the current count.',
 'Admin', 5),

('payment_management',
 'payment management,track payment,payment record,payment history,manage payment,all payments',
 '**Payment Management** 💳\n\nAll payments are automatically recorded when students register for paid events:\n\n• 📊 View all payments from the **Payments** section\n• 💰 Check total revenue: *"Total revenue"*\n• ✅ All payments are marked **Success** on submission\n• 🔍 Filter by event, student, or payment mode\n\nTransaction references are stored for audit purposes.',
 'Admin', 5),

('feedback_management',
 'manage feedback,view feedback,all feedback,student feedback,event feedback,comments',
 '**Feedback & Ratings** ⭐\n\nStudents submit feedback after participating in events:\n\n• View all feedback from the **Feedback** section\n• Ratings are on a **1–5 star** scale\n• Comments provide qualitative insights\n• Use feedback to improve future events\n\nAsk me: *"Average rating"* to see the current average.',
 'Admin', 5),

('registration_management',
 'manage registration,approve all,registration queue,bulk approve,pending list',
 '**Managing Registrations** 📝\n\nFrom the **Registrations** section:\n\n• ⏳ **Pending** — new registrations awaiting approval\n• ✅ **Confirm** — approve a student''s registration\n• ❌ **Cancel** — reject or cancel a registration\n• 🔍 Filter by event, student, or status\n\nAsk me: *"Pending registrations"* to see the current count.',
 'Admin', 5);

