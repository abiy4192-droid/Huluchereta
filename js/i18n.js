(() => {
  const DICT = `
Home|መነሻ
Log In|ግባ
Sign In|ግባ
Log Out|ውጣ
Register|ተመዝገብ
Dashboard|ዳሽቦርድ
Projects|ፕሮጀክቶች
Bids|ጨረታዎች
My Bids|ጨረታዎቼ
Profile|መገለጫ
Company Profile|የድርጅት መገለጫ
Notifications|ማሳወቂያዎች
Settings|ቅንብሮች
+ Publish Project|+ ፕሮጀክት አውጣ
Publish Project|ፕሮጀክት አውጣ
Compare & Award Bids|ጨረታዎችን አወዳድርና ስጥ
Primary Navigation|ዋና ማውጫ
Toggle sidebar|የጎን ማውጫን አሳይ/ደብቅ
HOSSANA CITY PROCUREMENT|የሆሳዕና ከተማ ግዥ
Huluchereta — Hossana City Procurement|ሁሉጨረታ — የሆሳዕና ከተማ ግዥ
Verified|የተረጋገጠ
Verified by Huluchereta editorial team|በሁሉጨረታ አርታዒ ቡድን የተረጋገጠ
Contractor|ተቋራጭ
CONTRACTOR|ተቋራጭ
Client|ደንበኛ
CLIENT|ደንበኛ
Editor|አርታዒ
SuperAdmin|ዋና አስተዳዳሪ
Active|ንቁ
Contractor · Active|ተቋራጭ · ንቁ
Pending Review|ግምገማ በመጠባበቅ ላይ
Changes Requested|ማስተካከያ ተጠይቋል
Approved|ጸድቋል
Awarded|ተሰጥቷል
Won|አሸንፏል
Shortlisted|ለአጭር ዝርዝር ተመርጧል
Rejected|ውድቅ ተደርጓል
Lost|አላሸነፈም
Open|ክፍት
Draft|ረቂቅ
Suspended|ታግዷል
Withdrawn|ተነስቷል
Closing Soon|በቅርቡ ይዘጋል
Closed|ተዘግቷል
Submitted|ገብቷል
Under Review|በግምገማ ላይ
All|ሁሉም
Required|አስፈላጊ
If Applicable|የሚመለከተው ከሆነ
Permanent|ቋሚ
Building Construction|የሕንፃ ግንባታ
Road Infrastructure|የመንገድ መሠረተ ልማት
Water & Sanitation|ውሃና ንጽሕና አጠባበቅ
Consultancy|የማማከር አገልግሎት
Public Open Bidding|ግልጽ ጨረታ
Restricted Bidding|ውስን ጨረታ
Request for Quotations|የዋጋ ማቅረቢያ ጥያቄ
Governmental institution|የመንግሥት ተቋም
Private developer|የግል አልሚ
Government Institution / Public Body|የመንግሥት ተቋም / የሕዝብ አካል
Private Developer / Enterprise|የግል አልሚ / ድርጅት
Grade 1|ደረጃ 1
Grade 2|ደረጃ 2
Grade 3|ደረጃ 3
Grade 4|ደረጃ 4
Grade 5|ደረጃ 5
Grade 3+|ደረጃ 3+
Grade 4+|ደረጃ 4+
Grade 5+|ደረጃ 5+
Category I Consultancy|ምድብ 1 ማማከር
Commercial Business License|የንግድ ሥራ ፈቃድ
TIN Certificate|የግብር ከፋይ መለያ (TIN) የምስክር ወረቀት
VAT Certificate|የተ.እ.ታ የምስክር ወረቀት
Tax Clearance Certificate|የታክስ ክሊራንስ የምስክር ወረቀት
ERCA Tax Clearance Certificate|የገቢዎች ታክስ ክሊራንስ የምስክር ወረቀት
Certificate of Competence (CoC)|የብቃት ማረጋገጫ የምስክር ወረቀት (CoC)
Certificate of Competence ({})|የብቃት ማረጋገጫ ({})
Past Projects Portfolio|የቀድሞ ሥራዎች ማስረጃ
Public bodies are exempt from obtaining a standard commercial trade license but must prove their legal existence, authority, and financial capacity.|የሕዝብ አካላት የንግድ ፈቃድ ማውጣት አይጠበቅባቸውም፤ ነገር ግን ሕጋዊ ሕልውናቸውን፣ ሥልጣናቸውንና የፋይናንስ አቅማቸውን ማረጋገጥ አለባቸው።
Establishment Mandate / Proclamation|የማቋቋሚያ ሥልጣን / አዋጅ
The legal document or proclamation that creates the public institution, establishing its legal right to operate and procure.|ተቋሙን ያቋቋመና የመሥራትና የመግዛት ሕጋዊ መብቱን የሚያረጋግጥ ሰነድ ወይም አዋጅ።
Official Procurement Delegation Letter|ይፋዊ የግዥ ውክልና ደብዳቤ
Signed and stamped letter from the head of the institution authorizing a specific representative to post tenders and manage procurement.|ተወካዩ ጨረታ እንዲያወጣና ግዥ እንዲያስተዳድር በተቋሙ ኃላፊ የተፈረመና ማኅተም ያረፈበት ደብዳቤ።
Public Body TIN Certificate|የሕዝብ አካል TIN የምስክር ወረቀት
10-digit Tax Identification Number issued by the Ministry of Finance (MoF) or Regional Revenue Bureau specifically for the public entity.|በገንዘብ ሚኒስቴር ወይም በክልል ገቢዎች ቢሮ ለተቋሙ የተሰጠ ባለ 10 አሃዝ የግብር ከፋይ መለያ ቁጥር።
Approved Budget / Procurement Plan Clearance|የጸደቀ በጀት / የግዥ ዕቅድ ማረጋገጫ
Proof from the Finance Office or BoFED that funds have been allocated and approved for the project.|ለፕሮጀክቱ በጀት መመደቡንና መጽደቁን ከፋይናንስ ጽ/ቤት የተሰጠ ማረጋገጫ።
Standard Bidding Document (SBD)|መደበኛ የጨረታ ሰነድ (SBD)
Standard bidding documents issued by PPPA (or prior written approval for a non-standard document).|በግዥ ባለሥልጣን የወጣ መደበኛ የጨረታ ሰነድ (ወይም ለሌላ ሰነድ አስቀድሞ የተሰጠ የጽሑፍ ፈቃድ)።
Private developers must prove their corporate legitimacy, technical qualification, and project-specific compliance.|የግል አልሚዎች ሕጋዊነታቸውን፣ የቴክኒክ ብቃታቸውንና ለፕሮጀክቱ የሚያስፈልጉትን መስፈርቶች ማሟላታቸውን ማረጋገጥ አለባቸው።
Renewed Business License|የታደሰ የንግድ ፈቃድ
Valid, current commercial trade license covering the relevant business stream (e.g., construction, real estate).|የሥራ ዘርፉን (ለምሳሌ ግንባታ፣ ሪል እስቴት) የሚሸፍን ጊዜው ያላለፈ የንግድ ፈቃድ።
Proof from the tax authority that the company has no outstanding tax liabilities.|ድርጅቱ ያልተከፈለ የግብር ዕዳ እንደሌለበት ከግብር ባለሥልጣን የተሰጠ ማረጋገጫ።
VAT Registration Certificate|የተ.እ.ታ ምዝገባ የምስክር ወረቀት
Valid Value Added Tax registration certificate.|ጊዜው ያላለፈ የተጨማሪ እሴት ታክስ ምዝገባ የምስክር ወረቀት።
Investment Permit (If Applicable)|የኢንቨስትመንት ፈቃድ (የሚመለከተው ከሆነ)
For large-scale projects, international companies, or special economic zones (issued by Ethiopian Investment Commission).|ለትላልቅ ፕሮጀክቶች፣ ለዓለም አቀፍ ድርጅቶች ወይም ለልዩ ኢኮኖሚ ዞኖች (በኢትዮጵያ ኢንቨስትመንት ኮሚሽን የሚሰጥ)።
Construction License (Grade 1–10)|የግንባታ ፈቃድ (ደረጃ 1–10)
Construction License (Grade 1-10)|የግንባታ ፈቃድ (ደረጃ 1-10)
Mandatory for construction works; graded (1–10) by the Ministry of Urban Development and Construction.|ለግንባታ ሥራ ግዴታ ነው፤ ደረጃው (1–10) በከተማ ልማትና ኮንስትራክሽን ሚኒስቴር ይሰጣል።
Land Lease / Ownership Documents|የመሬት ሊዝ / የባለቤትነት ሰነዶች
Proof of legal right to the land where the project will be developed.|ፕሮጀክቱ በሚሠራበት መሬት ላይ ሕጋዊ መብት እንዳለዎት ማረጋገጫ።
Environmental & Social Impact Assessment (ESIA)|የአካባቢና ማኅበራዊ ተጽዕኖ ግምገማ (ESIA)
Approval or clearance from the relevant environmental authority, especially for large-scale developments.|በተለይ ለትላልቅ ልማቶች ከሚመለከተው የአካባቢ ጥበቃ አካል የተሰጠ ፈቃድ።
Register as {}|እንደ {} ይመዝገቡ
Publish verified tenders for municipal & institutional works|ለማዘጋጃ ቤትና ለተቋማት ሥራዎች የተረጋገጡ ጨረታዎችን ያውጡ
Submit CoC & license credentials to bid across Hossana|በሆሳዕና ለመወዳደር የብቃት ማረጋገጫና ፈቃድዎን ያስገቡ
Huluchereta • Hossana City Procurement Portal|ሁሉጨረታ • የሆሳዕና ከተማ የግዥ መግቢያ
Transparent Tenders.|ግልጽ ጨረታዎች።
Trusted Bids.|ታማኝ ውድድር።
Real Opportunities.|እውነተኛ ዕድሎች።
Connecting editorially verified contractors and public or institutional clients across Hossana City in one central procurement hub.|የተረጋገጡ ተቋራጮችን ከሆሳዕና ከተማ የመንግሥትና የተቋማት ደንበኞች ጋር በአንድ ማዕከላዊ የግዥ መድረክ እናገናኛለን።
Editor Comment:|የአርታዒ አስተያየት፦
Editor comment: {}|የአርታዒ አስተያየት፦ {}
Requested to resend: {}|እንደገና እንዲልኩ የተጠየቀው፦ {}
Please upload an updated file.|እባክዎ የታደሰ ፋይል ይስቀሉ።
Please re-upload this file.|እባክዎ ይህን ፋይል እንደገና ይስቀሉ።
Please review and update the requested registration details/files.|እባክዎ የተጠየቁትን የምዝገባ መረጃዎች/ፋይሎች ገምግመው ያስተካክሉ።
Ready to upload: {}|ለመስቀል ዝግጁ፦ {}
Update & Resubmit Files|ፋይሎችን አስተካክለው እንደገና ይላኩ
Registered Email|የተመዘገበ ኢሜይል
Password|የይለፍ ቃል
Forgot Password?|የይለፍ ቃል ረሱ?
Signing in...|በመግባት ላይ...
Sign in with your approved Contractor or Client email and password.|በጸደቀው የተቋራጭ ወይም የደንበኛ ኢሜይልና የይለፍ ቃል ይግቡ።
Registered Account Email|የተመዘገበ መለያ ኢሜይል
Sending Code...|ኮድ በመላክ ላይ...
Sending...|በመላክ ላይ...
Send Code|ኮድ ላክ
Send Verification Code|የማረጋገጫ ኮድ ላክ
Resend Code|ኮድ እንደገና ላክ
Back to Log In|ወደ መግቢያ ተመለስ
Return to Log In|ወደ መግቢያ ተመለስ
New Password|አዲስ የይለፍ ቃል
New password|አዲስ የይለፍ ቃል
Confirm New Password|አዲሱን የይለፍ ቃል ያረጋግጡ
Re-enter your new password|አዲሱን የይለፍ ቃል ደግመው ያስገቡ
Re-enter your password|የይለፍ ቃሉን ደግመው ያስገቡ
Confirm Password|የይለፍ ቃል ያረጋግጡ
6+ chars, A-Z, a-z, 0-9, special char|6+ ፊደላት፣ A-Z፣ a-z፣ 0-9፣ ልዩ ምልክት
Password (6+, A-Z, a-z, 0-9, symbol)|የይለፍ ቃል (6+፣ A-Z፣ a-z፣ 0-9፣ ምልክት)
6-Digit Verification Code|ባለ 6 አሃዝ የማረጋገጫ ኮድ
Change Email|ኢሜይል ቀይር
Save New Password|አዲሱን የይለፍ ቃል አስቀምጥ
Password Reset Complete|የይለፍ ቃል ተቀይሯል
Your new password for|የዚህ መለያ አዲስ የይለፍ ቃል፦
is now|አሁን
active.|ሥራ ጀምሯል።
Reset Password (Client & Contractor)|የይለፍ ቃል ቀይር (ደንበኛና ተቋራጭ)
Enter the email address registered on your Contractor or Client account to receive a 6-digit verification code and set a new password.|ባለ 6 አሃዝ የማረጋገጫ ኮድ ለመቀበልና አዲስ የይለፍ ቃል ለማዘጋጀት በመለያዎ የተመዘገበውን ኢሜይል ያስገቡ።
Step 1: Account Creation|ደረጃ 1፦ መለያ መፍጠር
Step 2: Company Identity|ደረጃ 2፦ የድርጅት ማንነት
Step 2: Organization Identity|ደረጃ 2፦ የተቋም ማንነት
Step 3: Construction Qualification and Bid Preferences|ደረጃ 3፦ የግንባታ ብቃትና የጨረታ ምርጫዎች
Step 3: Authorized Representative|ደረጃ 3፦ ሕጋዊ ተወካይ
Step 4: Uploading supporting Documents|ደረጃ 4፦ ደጋፊ ሰነዶችን መስቀል
Step 4: Upload Supporting Documents|ደረጃ 4፦ ደጋፊ ሰነዶችን ይስቀሉ
Step 5: Email Verification|ደረጃ 5፦ ኢሜይል ማረጋገጥ
Step 6: Review and Submit|ደረጃ 6፦ ገምግመው ያስገቡ
Step 6: Review & Submit|ደረጃ 6፦ ገምግመው ያስገቡ
Step 2 • Business Credentials|ደረጃ 2 • የንግድ ማስረጃዎች
Step 2 • Tax & Compliance|ደረጃ 2 • ግብርና ተገዢነት
Step 2 • Institutional Authority|ደረጃ 2 • የተቋም ሥልጣን
Step 3 • Technical Qualification|ደረጃ 3 • የቴክኒክ ብቃት
Step 3 • Financial & Tax Clearance|ደረጃ 3 • የፋይናንስና የታክስ ክሊራንስ
Step {} of {}|ደረጃ {} ከ {}
Full Name|ሙሉ ስም
Full name|ሙሉ ስም
Email|ኢሜይል
Email:|ኢሜይል፦
Phone|ስልክ
Name:|ስም፦
I declare that all information and uploaded documents are accurate and submitted for Huluchereta editorial review.|የሰጠሁት መረጃና የሰቀልኳቸው ሰነዶች ትክክለኛ መሆናቸውንና ለሁሉጨረታ አርታዒ ግምገማ ማቅረቤን አረጋግጣለሁ።
Upload|ስቀል
Upload File|ፋይል ስቀል
Replace File|ፋይል ተካ
View File|ፋይል ይመልከቱ
Legal Name|ሕጋዊ ስም
TIN|የግብር ከፋይ መለያ (TIN)
Business License No.|የንግድ ፈቃድ ቁጥር
Address (Hossana City)|አድራሻ (ሆሳዕና ከተማ)
License Grade|የፈቃድ ደረጃ
CoC Number|የብቃት ማረጋገጫ ቁጥር
Issuing Authority|ሰጪው አካል
Trade Categories|የሥራ ዘርፎች
Enter the 6-digit verification code sent to|ባለ 6 አሃዝ የማረጋገጫ ኮድ የተላከበት፦
Enter the verification code sent to|የማረጋገጫ ኮድ የተላከበት፦
Entity:|ድርጅት፦
TIN / License:|TIN / ፈቃድ፦
Location:|ቦታ፦
Organization Type|የተቋም ዓይነት
Registration No.|የምዝገባ ቁጥር
Authorized Representative Full Name|የሕጋዊ ተወካይ ሙሉ ስም
Official Title / Position|ይፋዊ የሥራ መደብ
Representative Direct Phone|የተወካዩ ቀጥታ ስልክ
Must match the official named in your Signed & Stamped Delegation / Power of Attorney letter in Step 4.|በደረጃ 4 በሚያስገቡት የተፈረመና ማኅተም ያለበት የውክልና ደብዳቤ ላይ ከተጠቀሰው ኃላፊ ጋር መመሳሰል አለበት።
Select|ምረጥ
Selected|ተመርጧል
Select Entity Category|የድርጅት ምድብ ይምረጡ
Client Category:|የደንበኛ ምድብ፦
Application Submitted for Editorial Review|ማመልከቻዎ ለአርታዒ ግምገማ ተልኳል
Application submitted for editorial review.|ማመልከቻው ለአርታዒ ግምገማ ተልኳል።
Ref ID: {}|ማጣቀሻ ቁጥር፦ {}
Log In with Registered Account|በተመዘገበው መለያ ይግቡ
Save & Continue|አስቀምጠው ይቀጥሉ
Submit|አስገባ
Back|ተመለስ
Grade 5+ license requirement|የደረጃ 5+ ፈቃድ መስፈርት
Past performance threshold|የቀድሞ ሥራ አፈጻጸም መመዘኛ
Sector-specific experience in Hossana City|በሆሳዕና ከተማ በዘርፉ ያለ ልምድ
Project Title|የፕሮጀክት ርዕስ
Budget|በጀት
Budget:|በጀት፦
Budget (ETB)|በጀት (ብር)
Deadline|የመጨረሻ ቀን
Location (Hossana City / Sub-City / Kebele)|ቦታ (ሆሳዕና ከተማ / ክፍለ ከተማ / ቀበሌ)
Expected Duration (months)|የሚጠበቀው ጊዜ (በወራት)
Description / Scope of Work|መግለጫ / የሥራው ወሰን
Describe the work to be done: what will be built or repaired, size, number of floors/length, and the expected result.|የሚሠራውን ሥራ ይግለጹ፦ ምን እንደሚገነባ ወይም እንደሚጠገን፣ መጠኑ፣ የፎቅ ብዛት/ርዝመት እና የሚጠበቀው ውጤት።
Materials Needed|የሚያስፈልጉ ቁሳቁሶች
List the materials and rough quantities, e.g. Cement 500 bags, Rebar 12mm 8 tons, Hollow concrete blocks 6,000, Gravel 120 m3.|ቁሳቁሶቹንና ግምታዊ መጠናቸውን ይዘርዝሩ፤ ለምሳሌ ሲሚንቶ 500 ከረጢት፣ ባለ 12ሚ.ሜ ብረት 8 ቶን፣ ብሎኬት 6,000፣ ጠጠር 120 ሜ.ኩ።
Technical Specifications|የቴክኒክ ዝርዝሮች
Technical Specifications / Standards|የቴክኒክ ዝርዝሮች / ደረጃዎች
e.g. Concrete grade C-25, finishing type, drawings supplied, Ethiopian Building Code (EBCS) requirements.|ለምሳሌ ኮንክሪት C-25፣ የማጠናቀቂያ ዓይነት፣ የሚቀርቡ ንድፎች፣ የኢትዮጵያ የሕንፃ ኮድ (EBCS) መስፈርቶች።
Other Requirements|ሌሎች መስፈርቶች
e.g. site access, safety rules, labour needs, equipment, working hours, payment terms, warranty.|ለምሳሌ የቦታው መግቢያ፣ የደኅንነት ደንቦች፣ የሠራተኛ ፍላጎት፣ መሣሪያዎች፣ የሥራ ሰዓት፣ የክፍያ ሁኔታ፣ ዋስትና።
e.g., Upload a clear scan showing the official stamp|ለምሳሌ ይፋዊ ማኅተሙ የሚታይ ግልጽ ቅጂ ይስቀሉ
ETB {}|{} ብር
Due {}|እስከ {}
Load into Form|ወደ ቅጹ ጫን
Saved Project Drafts ({})|የተቀመጡ ረቂቅ ፕሮጀክቶች ({})
Bidding Mode|የጨረታ ዓይነት
Create / Publish Project (Hossana City)|ፕሮጀክት ፍጠር / አውጣ (ሆሳዕና ከተማ)
Category|ምድብ
Qualification Requirements|የብቃት መስፈርቶች
Save Draft|ረቂቅ አስቀምጥ
Publish|አውጣ
Client Dashboard — Hossana City|የደንበኛ ዳሽቦርድ — ሆሳዕና ከተማ
Signed in as|የገቡት በ፦
• Review|• ይገምግሙ
verified contractor bids and manage Hossana tenders.|የተረጋገጡ ተቋራጮችን ጨረታዎች እና የሆሳዕና ጨረታዎችን ያስተዳድሩ።
Open Bid Comparison|የጨረታ ማነጻጸሪያ ክፈት
Editors only|ለአርታዒዎች ብቻ
Please log in with an editor account to open the review console.|የግምገማ ገጹን ለመክፈት በአርታዒ መለያ ይግቡ።
No uploaded files found for this registration application.|ለዚህ የምዝገባ ማመልከቻ የተሰቀለ ፋይል አልተገኘም።
Registration Step|የምዝገባ ደረጃ
Specify what to resend for {}|ለ{} ምን እንደገና መላክ እንዳለበት ይግለጹ
Require applicant to resend this file|አመልካቹ ይህን ፋይል እንደገና እንዲልክ ጠይቅ
Role: {}|ሚና፦ {}
Email: {}|ኢሜይል፦ {}
TIN: {}|TIN፦ {}
CoC:|የብቃት ማረጋገጫ፦
Address:|አድራሻ፦
Address|አድራሻ
Current Note:|የአሁኑ ማስታወሻ፦
Uploaded Registration Files:|የተሰቀሉ የምዝገባ ፋይሎች፦
Editorial / Public Review Note|የአርታዒ ግምገማ ማስታወሻ
Approve & Activate|አጽድቅና አንቃ
Request Changes|ማስተካከያ ጠይቅ
Reject|ውድቅ አድርግ
Editorial Review Console — Hossana City|የአርታዒ ግምገማ ገጽ — ሆሳዕና ከተማ
Select an application, inspect uploaded registration files, choose any specific files to resend with instructions, and click|ማመልከቻ ይምረጡ፣ የተሰቀሉ ፋይሎችን ይመርምሩ፣ እንደገና የሚላኩ ፋይሎችን ከመመሪያ ጋር ይምረጡ፣ ከዚያም ይጫኑ
or|ወይም
Bids are sealed until the deadline ({}). Amounts and ranking appear after it passes.|ጨረታዎች እስከ መጨረሻው ቀን ({}) ድረስ የታሸጉ ናቸው። ዋጋና ደረጃ ከዚያ በኋላ ይታያሉ።
No bids on this tender yet.|በዚህ ጨረታ እስካሁን የገባ የለም።
Sealed until deadline|እስከ መጨረሻው ቀን የታሸገ
ETB|ብር
Shortlist|ለአጭር ዝርዝር ምረጥ
Award|አሸናፊ አድርግ
Contractor View (Read-Only)|የተቋራጭ መረጃ (ለንባብ ብቻ)
View Profile|መገለጫ ይመልከቱ
Award confirmed and notifications sent to all bidders.|አሸናፊው ተረጋግጧል፤ ለሁሉም ተወዳዳሪዎች ማሳወቂያ ተልኳል።
Bid Comparison — {}|የጨረታ ማነጻጸሪያ — {}
Only editorially verified contractors appear here.|እዚህ የሚታዩት በአርታዒ የተረጋገጡ ተቋራጮች ብቻ ናቸው።
Tender|ጨረታ
Client Organization|የደንበኛ ድርጅት
Account Role:|የመለያ ሚና፦
Client (Tender Issuer)|ደንበኛ (ጨረታ አውጪ)
Active Tenders:|ንቁ ጨረታዎች፦
Huluchereta — Hossana City|ሁሉጨረታ — ሆሳዕና ከተማ
Go to My Dashboard|ወደ ዳሽቦርዴ ሂድ
Active Bids|ንቁ ጨረታዎች
Projects Won|የተሸነፉ ፕሮጀክቶች
Win Rate|የማሸነፍ መጠን
Deadlines This Week|በዚህ ሳምንት የሚያበቁ
View & Bid|ይመልከቱና ይወዳደሩ
Browse Hossana Projects|የሆሳዕና ፕሮጀክቶችን ይመልከቱ
Recommended Hossana Projects|የሚመከሩ የሆሳዕና ፕሮጀክቶች
Filter|አጣራ
Filters|ማጣሪያዎች
SHOWING PROJECTS IN HOSSANA CITY ONLY|የሆሳዕና ከተማ ፕሮጀክቶች ብቻ ይታያሉ
Hossana City Projects|የሆሳዕና ከተማ ፕሮጀክቶች
Reset|ዳግም አስጀምር
BID ID|የጨረታ መለያ
PROJECT|ፕሮጀክት
AMOUNT|መጠን
STATUS|ሁኔታ
Save|አስቀምጥ
Edit|አስተካክል
Completed Hossana City projects verified by|የተጠናቀቁና የተረጋገጡ የሆሳዕና ፕሮጀክቶች በ
Huluchereta will appear here.|ሁሉጨረታ እዚህ ይታያሉ።
Certificates|የምስክር ወረቀቶች
Past Projects|ያለፉ ፕሮጀክቶች
Notifications Center|የማሳወቂያ ማዕከል
Mark all as read|ሁሉንም እንደተነበበ ምልክት አድርግ
Current password (only when changing it)|የአሁኑ የይለፍ ቃል (ሲቀይሩ ብቻ)
Account Settings|የመለያ ቅንብሮች
ACCOUNT INFO|የመለያ መረጃ
PASSWORD CHANGE|የይለፍ ቃል መቀየር
NOTIFICATION PREFERENCES|የማሳወቂያ ምርጫዎች
Email alerts for tender & bid updates|ስለ ጨረታ ለውጦች የኢሜይል ማሳወቂያ
Deadline reminders for Hossana City tenders|የሆሳዕና ጨረታዎች የመጨረሻ ቀን ማስታወሻ
Save Settings|ቅንብሮችን አስቀምጥ
Business License expiry *|የንግድ ፈቃድ ማብቂያ *
CoC expiry *|የብቃት ማረጋገጫ ማብቂያ *
Tax Clearance No.|የታክስ ክሊራንስ ቁጥር
Tax Clearance expiry|የታክስ ክሊራንስ ማብቂያ
VAT No.|የተ.እ.ታ ቁጥር
VAT expiry|የተ.እ.ታ ማብቂያ
Leave empty if permanent|ቋሚ ከሆነ ባዶ ይተዉ
Certificate details (needed to approve)|የምስክር ወረቀት ዝርዝሮች (ለማጽደቅ ያስፈልጋሉ)
Read these from the uploaded documents. Bidders with an expired certificate are automatically not eligible.|እነዚህን ከተሰቀሉት ሰነዶች ያንብቡ። ጊዜው ያለፈበት ምስክር ወረቀት ያላቸው ተወዳዳሪዎች በቀጥታ ብቁ አይሆኑም።
Suspend|አግድ
Re-activate|እንደገና አንቃ
Users|ተጠቃሚዎች
Create Editor account|የአርታዒ መለያ ፍጠር
Create Editor|አርታዒ ፍጠር
Audit log (latest {})|የእንቅስቃሴ መዝገብ (የቅርብ {})
Description|መግለጫ
Location: {}|ቦታ፦ {}
Expected duration: {}|የሚጠበቀው ጊዜ፦ {}
You already submitted a sealed bid for this tender.|ለዚህ ጨረታ የታሸገ ዋጋ አስቀድመው አስገብተዋል።
Client: {}|ደንበኛ፦ {}
Est. Budget:|ግምታዊ በጀት፦
Sealed Bid Offer Amount (ETB)|የጨረታ ዋጋ (ብር)
Proposed Completion Duration|የማጠናቀቂያ ጊዜ
Cancel|ሰርዝ
Submit Sealed Bid|የታሸገ ጨረታ አስገባ
Hossana City Procurement Platform|የሆሳዕና ከተማ የግዥ መድረክ
Verified contractors|የተረጋገጡ ተቋራጮች
Sealed bids|የታሸጉ ጨረታዎች
Fair evaluation|ፍትሐዊ ግምገማ
Huluchereta. All rights reserved.|ሁሉጨረታ። መብቱ በሕግ የተጠበቀ ነው።
Version 2026.12.20|ስሪት 2026.12.20
© {} Huluchereta. All rights reserved.|© {} ሁሉጨረታ። መብቱ በሕግ የተጠበቀ ነው።
Hossana City|ሆሳዕና ከተማ
No published tenders yet|እስካሁን የወጣ ጨረታ የለም
Please enable JavaScript to use Huluchereta.|ሁሉጨረታን ለመጠቀም JavaScript ያንቁ።
Write a review note (or tick a file to resend) first.|መጀመሪያ የግምገማ ማስታወሻ ይጻፉ (ወይም እንደገና የሚላክ ፋይል ይምረጡ)።
{} approved and activated.|{} ጸድቆ ነቅቷል።
Changes requested from {}.|ከ{} ማስተካከያ ተጠይቋል።
User {}.|ተጠቃሚ፦ {}።
Editor account created.|የአርታዒ መለያ ተፈጥሯል።
This account cannot sign in yet (status: Changes Requested).|ይህ መለያ ገና መግባት አይችልም (ሁኔታ፦ ማስተካከያ ተጠይቋል)።
Your session expired. Please log in again.|ጊዜዎ አብቅቷል። እንደገና ይግቡ።
Session expired. Please log in again.|ጊዜዎ አብቅቷል። እንደገና ይግቡ።
Something went wrong.|ችግር ተፈጥሯል።
Something went wrong on the server. Please try again.|በሰርቨሩ ላይ ችግር ተፈጥሯል። እንደገና ይሞክሩ።
Request failed|ጥያቄው አልተሳካም
Request failed ({})|ጥያቄው አልተሳካም ({})
Cannot reach the server. Check that WampServer is running (green icon) and that you opened the site through http://localhost/ (not by double-clicking the file).|ሰርቨሩን ማግኘት አልተቻለም። WampServer መሥራቱን (አረንጓዴ ምልክት) እና ድረ ገጹን በ http://localhost/ መክፈትዎን ያረጋግጡ።
Could not open the document.|ሰነዱን መክፈት አልተቻለም።
Enter your email and password above, then choose the files to resend.|ከላይ ኢሜይልና የይለፍ ቃልዎን ካስገቡ በኋላ የሚላኩ ፋይሎችን ይምረጡ።
Enter your email and password.|ኢሜይልና የይለፍ ቃልዎን ያስገቡ።
Choose at least one replacement file.|ቢያንስ አንድ ምትክ ፋይል ይምረጡ።
Please select at least one replacement document to resubmit.|እንደገና ለመላክ ቢያንስ አንድ ምትክ ሰነድ ይምረጡ።
Updated documents submitted for editor review.|የታደሱት ሰነዶች ለአርታዒ ግምገማ ተልከዋል።
{} (Development mode: your code is {}. It is also written to api/storage/mail.log.)|{} (የሙከራ ሁነታ፦ ኮድዎ {} ነው። api/storage/mail.log ውስጥም ተጽፏል።)
Verification code sent to {}.|የማረጋገጫ ኮድ ወደ {} ተልኳል።
Enter a valid email address.|ትክክለኛ ኢሜይል ያስገቡ።
Enter the 6-digit verification code.|ባለ 6 አሃዝ የማረጋገጫ ኮድ ያስገቡ።
Enter the 6-digit verification code sent to your email.|ወደ ኢሜይልዎ የተላከውን ባለ 6 አሃዝ ኮድ ያስገቡ።
Passwords do not match.|የይለፍ ቃሎቹ አይመሳሰሉም።
Enter a valid full name (it must contain letters).|ትክክለኛ ሙሉ ስም ያስገቡ (ፊደላት ሊኖሩት ይገባል)።
Enter a valid full name.|ትክክለኛ ሙሉ ስም ያስገቡ።
Phone must start with +251 followed by exactly 9 digits.|ስልክ ቁጥሩ በ+251 ጀምሮ 9 አሃዞች ሊኖሩት ይገባል።
Phone number must start with +251 followed by exactly 9 digits.|ስልክ ቁጥሩ በ+251 ጀምሮ 9 አሃዞች ሊኖሩት ይገባል።
Representative phone must start with +251 followed by exactly 9 digits.|የተወካዩ ስልክ በ+251 ጀምሮ 9 አሃዞች ሊኖሩት ይገባል።
Enter the legal name.|ሕጋዊ ስሙን ያስገቡ።
Enter the legal name of your organization.|የድርጅትዎን ሕጋዊ ስም ያስገቡ።
TIN must be exactly 10 digits.|TIN በትክክል 10 አሃዝ መሆን አለበት።
This TIN is already registered.|ይህ TIN አስቀድሞ ተመዝግቧል።
Enter the Business License number.|የንግድ ፈቃድ ቁጥሩን ያስገቡ።
Enter your Business License number.|የንግድ ፈቃድ ቁጥርዎን ያስገቡ።
Enter your address.|አድራሻዎን ያስገቡ።
Enter your address in Hossana City.|በሆሳዕና ከተማ ያለዎትን አድራሻ ያስገቡ።
Enter your CoC number.|የብቃት ማረጋገጫ ቁጥርዎን ያስገቡ።
Enter your Certificate of Competence (CoC) number.|የብቃት ማረጋገጫ (CoC) ቁጥርዎን ያስገቡ።
Enter the issuing authority.|ሰጪውን አካል ያስገቡ።
Select at least one trade category.|ቢያንስ አንድ የሥራ ዘርፍ ይምረጡ።
Select at least one valid trade category.|ቢያንስ አንድ ትክክለኛ የሥራ ዘርፍ ይምረጡ።
Choose a valid organization type.|ትክክለኛ የተቋም ዓይነት ይምረጡ።
Choose an entity category.|የድርጅት ምድብ ይምረጡ።
Please upload: {}.|እባክዎ ይስቀሉ፦ {}።
Enter the registration number.|የምዝገባ ቁጥሩን ያስገቡ።
Enter your registration number.|የምዝገባ ቁጥርዎን ያስገቡ።
Enter the representative's full name.|የተወካዩን ሙሉ ስም ያስገቡ።
Enter the representative's title.|የተወካዩን የሥራ መደብ ያስገቡ።
Enter the authorized representative's name and title.|የሕጋዊ ተወካዩን ስምና የሥራ መደብ ያስገቡ።
Please verify your email address with the code we sent you.|በላክንልዎ ኮድ ኢሜይልዎን ያረጋግጡ።
Please tick the declaration before submitting.|ከማስገባትዎ በፊት ማረጋገጫውን ምልክት ያድርጉ።
Enter a valid bid amount in ETB.|ትክክለኛ የጨረታ ዋጋ በብር ያስገቡ።
Bid amount is too large.|የጨረታው ዋጋ በጣም ትልቅ ነው።
Enter the proposed completion duration, e.g. 9 Months.|የማጠናቀቂያ ጊዜ ያስገቡ፤ ለምሳሌ 9 Months።
Enter a valid completion duration (e.g., 9 Months).|ትክክለኛ የማጠናቀቂያ ጊዜ ያስገቡ (ለምሳሌ 9 Months)።
Sealed bid {} submitted.|የታሸገ ጨረታ {} ገብቷል።
Profile updated.|መገለጫው ተስተካክሏል።
Enter your current password to change it.|ለመቀየር የአሁኑን የይለፍ ቃል ያስገቡ።
Current password is incorrect.|የአሁኑ የይለፍ ቃል ትክክል አይደለም።
Settings saved.|ቅንብሮች ተቀምጠዋል።
Project {} published.|ፕሮጀክት {} ወጥቷል።
Enter a title to save a draft.|ረቂቅ ለማስቀመጥ ርዕስ ያስገቡ።
Draft {} saved.|ረቂቅ {} ተቀምጧል።
Bid shortlisted.|ጨረታው ለአጭር ዝርዝር ተመርጧል።
Award "{}" to {}? This cannot be undone.|"{}" ለ{} ይሰጥ? ይህ ሊቀለበስ አይችልም።
{} is larger than 5 MB.|{} ከ5 ሜባ ይበልጣል።
Only PDF, JPG or PNG files are accepted.|PDF፣ JPG ወይም PNG ፋይሎች ብቻ ይፈቀዳሉ።
Each file must be 5 MB or smaller.|እያንዳንዱ ፋይል ከ5 ሜባ መብለጥ የለበትም።
A file failed to upload (error code {}).|ፋይል መስቀል አልተሳካም (የስህተት ኮድ {})።
The files you selected are too large for the server (limit {}|የመረጧቸው ፋይሎች ለሰርቨሩ በጣም ትልቅ ናቸው (ገደብ {}
Password must be at least 6 characters long.|የይለፍ ቃሉ ቢያንስ 6 ፊደላት መሆን አለበት።
Password must include at least one uppercase letter (A-Z).|የይለፍ ቃሉ ቢያንስ አንድ ትልቅ ፊደል (A-Z) ሊኖረው ይገባል።
Password must include at least one lowercase letter (a-z).|የይለፍ ቃሉ ቢያንስ አንድ ትንሽ ፊደል (a-z) ሊኖረው ይገባል።
Password must include at least one number (0-9).|የይለፍ ቃሉ ቢያንስ አንድ ቁጥር (0-9) ሊኖረው ይገባል።
Password must include at least one special character (e.g., !@#$%^&*).|የይለፍ ቃሉ ቢያንስ አንድ ልዩ ምልክት (ለምሳሌ !@#$%^&*) ሊኖረው ይገባል።
Too many failed attempts. Try again in 15 minutes or reset your password.|ብዙ ያልተሳኩ ሙከራዎች። ከ15 ደቂቃ በኋላ ይሞክሩ ወይም የይለፍ ቃልዎን ይቀይሩ።
Invalid email or password. Register first or check credentials.|ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም። መጀመሪያ ይመዝገቡ ወይም መረጃዎን ያረጋግጡ።
Invalid email or password.|ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም።
Your application is currently "{}". Please wait until the editor accepts and activates your account.|ማመልከቻዎ አሁን "{}" ላይ ነው። አርታዒው መለያዎን እስኪያጸድቅና እስኪያነቃ ይጠብቁ።
Your account is {}.|የመለያዎ ሁኔታ፦ {}።
The verification code does not match the code sent to your email.|የማረጋገጫ ኮዱ ወደ ኢሜይልዎ ከተላከው ጋር አይመሳሰልም።
The code has expired. Please request a new one.|ኮዱ ጊዜው አልፏል። አዲስ ይጠይቁ።
Too many wrong attempts. Please request a new code.|ብዙ የተሳሳቱ ሙከራዎች። አዲስ ኮድ ይጠይቁ።
Please wait {} seconds before requesting another code.|ሌላ ኮድ ከመጠየቅዎ በፊት {} ሰከንድ ይጠብቁ።
This email is already registered. Please log in.|ይህ ኢሜይል አስቀድሞ ተመዝግቧል። ይግቡ።
Password updated successfully. You can now log in with your new password.|የይለፍ ቃሉ ተቀይሯል። አሁን በአዲሱ መግባት ይችላሉ።
Resubmission is only available when changes have been requested.|እንደገና መላክ የሚቻለው ማስተካከያ ሲጠየቅ ብቻ ነው።
Registration application not found.|የምዝገባ ማመልከቻው አልተገኘም።
Application not found.|ማመልከቻው አልተገኘም።
This application is already approved.|ይህ ማመልከቻ አስቀድሞ ጸድቋል።
You cannot review your own application.|የራስዎን ማመልከቻ መገምገም አይችሉም።
Enter the Business License and CoC expiry dates from the uploaded documents before approving.|ከማጽደቅዎ በፊት የንግድ ፈቃድና የብቃት ማረጋገጫ ማብቂያ ቀናትን ከሰነዶቹ ያስገቡ።
{} must be a date like 2027-06-30.|{} እንደ 2027-06-30 ያለ ቀን መሆን አለበት።
Unknown decision.|ያልታወቀ ውሳኔ።
Unknown purpose.|ያልታወቀ ዓላማ።
Endpoint not found.|የተጠየቀው አገልግሎት አልተገኘም።
Method not allowed.|ይህ ዘዴ አይፈቀድም።
Request body is not valid JSON.|የተላከው መረጃ ትክክል አይደለም።
Field "data" must contain valid JSON.|የተላከው መረጃ ትክክል አይደለም።
Please log in.|እባክዎ ይግቡ።
You do not have permission for this action.|ይህን ለማድረግ ፈቃድ የለዎትም።
Tender not found.|ጨረታው አልተገኘም።
Bid not found.|የገባው ጨረታ አልተገኘም።
User not found.|ተጠቃሚው አልተገኘም።
Document not found.|ሰነዱ አልተገኘም።
The file is missing on the server.|ፋይሉ ሰርቨሩ ላይ የለም።
Status must be Active or Suspended.|ሁኔታው ንቁ ወይም የታገደ መሆን አለበት።
You cannot change your own account status.|የራስዎን መለያ ሁኔታ መቀየር አይችሉም።
This account is still in editorial review. Use the Editor console to decide on it.|ይህ መለያ ገና በግምገማ ላይ ነው። ለመወሰን የአርታዒ ገጹን ይጠቀሙ።
Contractor profile not found.|የተቋራጭ መገለጫ አልተገኘም።
Contractor not found.|ተቋራጩ አልተገኘም።
Client profile not found.|የደንበኛ መገለጫ አልተገኘም።
Address cannot be empty.|አድራሻ ባዶ መሆን አይችልም።
Enter the project title and client.|የፕሮጀክቱን ርዕስና ደንበኛ ያስገቡ።
Enter a valid year.|ትክክለኛ ዓመት ያስገቡ።
Enter a valid project value in ETB.|ትክክለኛ የፕሮጀክት ዋጋ በብር ያስገቡ።
Choose a valid category.|ትክክለኛ ምድብ ይምረጡ።
Choose a valid bidding mode.|ትክክለኛ የጨረታ ዓይነት ይምረጡ።
Minimum grade must be between 1 and 5.|ዝቅተኛው ደረጃ ከ1 እስከ 5 መሆን አለበት።
License grade must be Grade 1 to Grade 5 or Category I Consultancy.|የፈቃድ ደረጃው ከ1 እስከ 5 ወይም ምድብ 1 ማማከር መሆን አለበት።
Please enter a valid Budget (ETB) greater than 0.|ከ0 የሚበልጥ ትክክለኛ በጀት (ብር) ያስገቡ።
Please enter a Project Title before publishing.|ከማውጣትዎ በፊት የፕሮጀክት ርዕስ ያስገቡ።
Please choose a Category.|ምድብ ይምረጡ።
Please select a submission Deadline.|የማስገቢያ የመጨረሻ ቀን ይምረጡ።
The deadline must be in the future.|የመጨረሻው ቀን ወደፊት መሆን አለበት።
Please enter a Location in Hossana City.|በሆሳዕና ከተማ ውስጥ ቦታ ያስገቡ።
Please describe the work needed (at least a short paragraph) in the Description.|በመግለጫው ውስጥ የሚያስፈልገውን ሥራ (ቢያንስ አጭር አንቀጽ) ይግለጹ።
Only drafts can be edited or deleted.|ማስተካከል ወይም መሰረዝ የሚቻለው ረቂቆችን ብቻ ነው።
Invitations are only for Restricted Bidding tenders.|ግብዣ ለውስን ጨረታዎች ብቻ ነው።
This tender is no longer accepting changes.|ይህ ጨረታ ከአሁን በኋላ ለውጥ አይቀበልም።
This tender is closed for bidding.|ይህ ጨረታ ተዘግቷል።
You have already submitted a bid for this tender.|ለዚህ ጨረታ አስቀድመው አስገብተዋል።
Bids cannot be withdrawn after the deadline.|ከመጨረሻው ቀን በኋላ ጨረታ ማንሳት አይቻልም።
Bid is already withdrawn.|ጨረታው አስቀድሞ ተነስቷል።
Bids are sealed until the deadline.|ጨረታዎች እስከ መጨረሻው ቀን የታሸጉ ናቸው።
This bid cannot be shortlisted.|ይህ ጨረታ ለአጭር ዝርዝር ሊመረጥ አይችልም።
This tender has already been awarded.|የዚህ ጨረታ አሸናፊ አስቀድሞ ተወስኗል።
A tender can only be awarded after its deadline has passed.|አሸናፊ መወሰን የሚቻለው የመጨረሻው ቀን ካለፈ በኋላ ነው።
Choose one of the bids submitted for this tender.|ለዚህ ጨረታ ከገቡት አንዱን ይምረጡ።
Your trade categories do not include {}.|የሥራ ዘርፎችዎ {}ን አያካትቱም።
This tender requires Grade {} or better; your license is Grade {}.|ይህ ጨረታ ደረጃ {} ወይም የተሻለ ይፈልጋል፤ የእርስዎ ፈቃድ ደረጃ {} ነው።
This tender requires Grade {} or better.|ይህ ጨረታ ደረጃ {} ወይም የተሻለ ይፈልጋል።
Deadline Reminder|የመጨረሻ ቀን ማስታወሻ
Status Changes|የሁኔታ ለውጥ
Award Result|የጨረታ ውጤት
Editorial Verification Active — Verified Badge Issued|የአርታዒ ማረጋገጫ ተጠናቋል — የማረጋገጫ ምልክት ተሰጥቷል
Huluchereta editorial team has verified your eligibility documents and activated your account.|የሁሉጨረታ አርታዒ ቡድን ሰነዶችዎን አረጋግጦ መለያዎን አንቅቷል።
Changes requested on your application|በማመልከቻዎ ላይ ማስተካከያ ተጠይቋል
Your application was rejected|ማመልከቻዎ ውድቅ ተደርጓል
Bid {} Submitted & Under Evaluation|ጨረታ {} ገብቶ በግምገማ ላይ ነው
Your sealed bid of ETB {} for {} has been recorded.|ለ{1} ያቀረቡት የ{0} ብር የታሸገ ዋጋ ተመዝግቧል።
New sealed bid on {}|በ{} ላይ አዲስ የታሸገ ጨረታ ገብቷል
A verified contractor submitted a bid. Amounts stay sealed until the deadline.|የተረጋገጠ ተቋራጭ ጨረታ አስገብቷል። ዋጋው እስከ መጨረሻው ቀን የታሸገ ነው።
Bid {} Shortlisted|ጨረታ {} ለአጭር ዝርዝር ተመርጧል
Your bid for {} was shortlisted.|ለ{} ያቀረቡት ጨረታ ለአጭር ዝርዝር ተመርጧል።
Congratulations! You won {}|እንኳን ደስ አለዎት! {}ን አሸንፈዋል
Tender {} was awarded to another bidder|ጨረታ {} ለሌላ ተወዳዳሪ ተሰጥቷል
Your bid was selected for: {}.|ጨረታዎ ተመርጧል፦ {}።
Thank you for bidding on: {}.|ስለተወዳደሩ እናመሰግናለን፦ {}።
You are invited to bid: {}|ለጨረታ ተጋብዘዋል፦ {}
Closing in {} Days: {}|በ{} ቀናት ውስጥ ይዘጋል፦ {}
Closing in {} Day: {}|በ{} ቀን ውስጥ ይዘጋል፦ {}
Bid submission for {} closes on {}.|የ{0} ጨረታ ማስገቢያ {1} ይዘጋል።`;

  const exact = new Map(), patterns = [];
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  DICT.trim().split("\n").forEach((line) => {
    const [en, am] = line.split("|");
    if (en.includes("{}")) patterns.push([new RegExp("^" + en.split("{}").map(esc).join("(.+?)") + "$"), am]);
    else exact.set(en, am);
  });

  function tr(s, depth = 0) {
    const key = s.replace(/\s+/g, " ").trim();
    if (!key || depth > 3) return s;
    let am = exact.get(key);
    if (!am) for (const [re, out] of patterns) {
      const m = key.match(re);
      if (!m) continue;
      let i = 0;
      am = out.replace(/\{(\d?)\}/g, (_, n) => tr(m[1 + (n === "" ? i++ : +n)], depth + 1));
      break;
    }
    if (!am) {
      const parts = key.split(/(\s*[·•|]\s*)/);
      if (parts.length > 1) { const j = parts.map((p, i) => (i % 2 ? p : tr(p, depth + 1))).join(""); if (j !== key) am = j; }
    }
    return am ? s.match(/^\s*/)[0] + am + s.match(/\s*$/)[0] : s;
  }

  let lang = "en";
  try { lang = localStorage.getItem("hlc_lang") || "en"; } catch {}
  window.t = (s) => (lang === "am" ? tr(s) : s);

  const ATTRS = ["placeholder", "title", "aria-label"];
  const seen = new WeakMap();

  function swap(node, key, get, set) {
    const now = get();
    let store = seen.get(node);
    const old = store?.[key];
    const en = old && old[1] === now ? old[0] : now;
    const am = tr(en);
    if (am !== en) { if (!store) seen.set(node, (store = {})); store[key] = [en, am]; }
    const next = lang === "am" ? am : en;
    if (next !== now) set(next);
  }
  function walk(n) {
    if (n.nodeType === 3) {
      const tag = n.parentNode?.tagName;
      if (["SCRIPT", "STYLE", "TEXTAREA"].includes(tag)) return;
      if (tag === "OPTION" && !n.parentNode.hasAttribute("value")) n.parentNode.setAttribute("value", n.data);
      swap(n, "text", () => n.data, (v) => (n.data = v));
    } else if (n.nodeType === 1) {
      ATTRS.forEach((a) => n.hasAttribute(a) && swap(n, a, () => n.getAttribute(a), (v) => n.setAttribute(a, v)));
      n.childNodes.forEach(walk);
    }
  }
  const title = document.title;
  function apply() {
    document.documentElement.lang = lang;
    document.title = window.t(title);
    walk(document.body);
  }
  window.addEventListener("DOMContentLoaded", () => {
    new MutationObserver((list) => list.forEach((m) => walk(m.target)))
      .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn btn-secondary";
    b.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:1000";
    const label = () => (b.textContent = lang === "am" ? "English" : "አማርኛ");
    b.onclick = () => {
      lang = lang === "am" ? "en" : "am";
      try { localStorage.setItem("hlc_lang", lang); } catch {}
      label(); apply();
    };
    label(); document.body.append(b); apply();
  });
})();
