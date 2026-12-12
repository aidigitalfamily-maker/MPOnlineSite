// English / Hindi toggle. Text on the page is written in English; when Hindi is chosen,
// any text that exactly matches a key below is swapped for its Hindi version (including text added later).
(function () {
  let lang = 'en';
  try { lang = localStorage.getItem('lang') || 'en'; } catch (e) {}
  const D = {
    'Family Business': 'पारिवारिक व्यापार',
    'Daily balances · review · approval': 'दैनिक बैलेंस · जाँच · मंज़ूरी',
    'Sign out': 'साइन आउट', 'Sign in': 'साइन इन', 'Email': 'ईमेल', 'Password': 'पासवर्ड',
    'Signing in…': 'साइन इन हो रहा है…', 'Signed in.': 'साइन इन हो गया।',
    'Hello': 'नमस्ते', 'Owner dashboard': 'मालिक डैशबोर्ड', 'Worker dashboard': 'कर्मचारी डैशबोर्ड',
    '+ New daily entry': '+ नई दैनिक एंट्री', 'Daily balance entry': 'दैनिक बैलेंस एंट्री',
    'Correct and resubmit entry': 'सुधार कर दोबारा भेजें',
    'Entry date': 'एंट्री की तारीख', 'Date': 'तारीख',
    'Account balances (₹)': 'खातों का बैलेंस (₹)', 'Cash': 'नकद', 'Cash (counted)': 'नकद (गिना हुआ)',
    'Expected cash as per register (optional)': 'रजिस्टर के अनुसार नकद (वैकल्पिक)',
    'Profit taken from shop today (₹)': 'आज दुकान से निकाला गया मुनाफ़ा (₹)',
    '0 if none': 'नहीं तो 0',
    'Remaining balance (calculated: SBI + MP Online + Fino + Cash)': 'बचा हुआ बैलेंस (SBI + MP Online + Fino + नकद)',
    'Transactions and notes': 'लेन-देन और नोट्स',
    "Today's transaction history": 'आज का लेन-देन इतिहास',
    "Copy today's full transaction list from each website and paste it below.": 'हर वेबसाइट से आज की पूरी लेन-देन सूची कॉपी करके नीचे पेस्ट करें।',
    'SBI transaction history (paste)': 'SBI लेन-देन इतिहास (पेस्ट करें)',
    'MP Online transaction history (paste)': 'MP Online लेन-देन इतिहास (पेस्ट करें)',
    'Fino transaction history (paste)': 'Fino लेन-देन इतिहास (पेस्ट करें)',
    "Paste today's SBI transactions here": 'आज के SBI लेन-देन यहाँ पेस्ट करें',
    "Paste today's MP Online transactions here": 'आज के MP Online लेन-देन यहाँ पेस्ट करें',
    "Paste today's Fino transactions here": 'आज के Fino लेन-देन यहाँ पेस्ट करें',
    'Total balance (calculated: SBI + MP Online + Fino + Cash)': 'कुल बैलेंस (SBI + MP Online + Fino + नकद)',
    'Last entry': 'पिछली एंट्री', 'Owner took profit': 'मालिक ने मुनाफ़ा निकाला', 'Owner added money': 'मालिक ने पैसे डाले',
    'Owner removed money': 'मालिक ने पैसे निकाले', 'Start today with': 'आज की शुरुआत', 'Change since start of day': 'आज की शुरुआत से बदलाव',
    'Owner took profit after closing': 'बंद करने के बाद मालिक ने मुनाफ़ा निकाला', '(not profit)': '(मुनाफ़ा नहीं)',
    'Log profit taken': 'निकाला गया मुनाफ़ा लिखें',
    "Today's entry": 'आज की एंट्री', 'My entries': 'मेरी एंट्रियाँ', 'Money lent': 'उधार दिए पैसे', 'Today': 'आज', 'Total': 'कुल',
    "Today's entry is submitted": 'आज की एंट्री भेज दी गई है',
    'The owner will check it. You can see all entries under My entries.': 'मालिक इसे जाँचेंगे। सभी एंट्री "मेरी एंट्रियाँ" में देख सकते हैं।',
    'Add entry for a missed day': 'छूटे हुए दिन की एंट्री जोड़ें',
    'More ▾': 'और ▾', 'Less ▴': 'कम ▴',
    'Daily entries': 'दैनिक एंट्री', 'Money given': 'दिए गए पैसे', 'Backup': 'बैकअप',
    'Copy for AI': 'AI के लिए कॉपी करें', 'Download for AI': 'AI के लिए डाउनलोड करें',
    'SBI transaction details': 'SBI लेन-देन विवरण', 'MP Online transaction details': 'MP Online लेन-देन विवरण',
    'Fino transaction details': 'Fino लेन-देन विवरण', 'Notes / expenses / remarks': 'नोट्स / खर्च / टिप्पणी',
    'Date, amount, transaction reference...': 'तारीख, रकम, लेन-देन संदर्भ...',
    'Submit for approval': 'मंज़ूरी के लिए भेजें', 'Cancel': 'रद्द करें',
    'My submissions': 'मेरी एंट्रियाँ', 'Money given out': 'दिए गए पैसे',
    'Note down money you gave to someone. When it comes back, tap "Mark returned"; the owner will then confirm.': 'किसी को दिए गए पैसे यहाँ लिखें। पैसे वापस आने पर "वापस मिला" दबाएँ; फिर मालिक पुष्टि करेंगे।',
    'Given to (person)': 'किसे दिया (नाम)', 'Name': 'नाम', 'Amount (₹)': 'रकम (₹)', 'Amount': 'रकम',
    'Note (optional)': 'नोट (वैकल्पिक)', 'Reason / details': 'कारण / विवरण', 'Note': 'नोट',
    'Save': 'सेव करें', 'My records': 'मेरे रिकॉर्ड', 'Mark returned': 'वापस मिला',
    'not returned': 'वापस नहीं मिला', 'returned - awaiting owner': 'वापस मिला - मालिक की पुष्टि बाकी', 'all done': 'पूरा हुआ',
    'submitted': 'भेजा गया', 'correction required': 'सुधार ज़रूरी', 'approved': 'मंज़ूर',
    'Owner remark:': 'मालिक की टिप्पणी:', 'Owner feedback:': 'मालिक की टिप्पणी:',
    'Edit and resubmit': 'सुधारें और दोबारा भेजें', 'Profit taken:': 'निकाला गया मुनाफ़ा:',
    'Given': 'दिया', 'Returned': 'वापस', 'Settled': 'पूरा',
    'Enter at least one balance.': 'कम से कम एक बैलेंस भरें।', 'Saving…': 'सेव हो रहा है…',
    'Submitted for owner approval.': 'मालिक की मंज़ूरी के लिए भेज दिया।',
    'No submissions yet.': 'अभी तक कोई एंट्री नहीं।', 'Saved.': 'सेव हो गया।',
    'Enter the person and an amount above 0.': 'नाम और 0 से ज़्यादा रकम भरें।',
    'No records yet.': 'अभी कोई रिकॉर्ड नहीं।',
    'Cash matches': 'नकद सही है', 'Cash short by': 'नकद कम है', 'Cash extra by': 'नकद ज़्यादा है',
    'Date cannot be in the future.': 'तारीख आगे की नहीं हो सकती।',
    'You already submitted an entry for this date': 'इस तारीख की एंट्री पहले ही भेजी जा चुकी है',
    'If it needs changes, ask the owner to send it back for correction.': 'बदलाव चाहिए तो मालिक से सुधार के लिए वापस भेजने को कहें।',
    'Dashboard': 'डैशबोर्ड', 'Download all (JSON for AI)': 'सब डाउनलोड करें (AI के लिए JSON)',
    'Entries CSV': 'एंट्री CSV', 'Money given CSV': 'दिए गए पैसे CSV', 'Expenses CSV': 'खर्च CSV',
    'Expenses': 'खर्च', 'Month': 'महीना', 'Category': 'श्रेणी', 'Paid from': 'किससे भुगतान', 'Add expense': 'खर्च जोड़ें',
    'Rent': 'किराया', 'Electricity': 'बिजली', 'Internet / Phone': 'इंटरनेट / फ़ोन', 'Salary': 'वेतन',
    'Supplies / Stationery': 'सामान / स्टेशनरी', 'Repairs': 'मरम्मत', 'Tea / Food': 'चाय / खाना', 'Travel': 'यात्रा', 'Other': 'अन्य',
    'Shop money (already in balances)': 'दुकान का पैसा (बैलेंस में शामिल)', "Owner's own pocket": 'मालिक की अपनी जेब',
    'Shop money': 'दुकान का पैसा', "Owner's pocket": 'मालिक की जेब', 'Details': 'विवरण',
    'All': 'सभी', 'Pending review': 'जाँच बाकी', 'Corrections': 'सुधार', 'Approved': 'मंज़ूर',
    'Not returned': 'वापस नहीं मिला', 'Returned (confirm)': 'वापस मिला (पुष्टि करें)', 'All done': 'पूरा हुआ', 'Not received': 'नहीं मिला',
    'Approve & lock': 'मंज़ूर करें और लॉक करें', 'Request correction': 'सुधार माँगें', 'Reopen for correction': 'सुधार के लिए फिर खोलें',
    'See more details': 'पूरी जानकारी देखें', 'Hide details': 'जानकारी छुपाएँ', 'Edit': 'बदलें', 'Download': 'डाउनलोड', 'Delete': 'हटाएँ',
    'Save changes': 'बदलाव सेव करें',
    'Latest balance': 'ताज़ा बैलेंस', 'Profit taken (month)': 'निकाला गया मुनाफ़ा (महीना)', 'Est. profit (month)': 'अनुमानित मुनाफ़ा (महीना)',
    'Expenses (month)': 'खर्च (महीना)', 'Money out with people': 'लोगों के पास पैसे', 'Cash difference (month)': 'नकद अंतर (महीना)',
    'Balance': 'बैलेंस', 'Profit taken': 'निकाला गया मुनाफ़ा', 'Est. profit': 'अनुमानित मुनाफ़ा', 'Cash diff': 'नकद अंतर',
    'Last 7 days': 'पिछले 7 दिन', 'By month': 'महीने के अनुसार',
    'Backup & reset': 'बैकअप और रीसेट', 'Download full backup': 'पूरा बैकअप डाउनलोड करें', 'Delete old data': 'पुराना डेटा हटाएँ',
    'No entries in this view.': 'इस सूची में कोई एंट्री नहीं।', 'No records in this view.': 'इस सूची में कोई रिकॉर्ड नहीं।',
    'No entries yet.': 'अभी कोई एंट्री नहीं।', 'No expenses yet.': 'अभी कोई खर्च नहीं।', 'Loading…': 'लोड हो रहा है…', 'Money': 'पैसे', 'Photocopy': 'फोटोकॉपी', 'Growth': 'ग्रोथ', '3-year plan': '3 साल की योजना', 'Enter last month profit': 'पिछले महीने का मुनाफ़ा डालें', 'Tap a missed day to mark it as an off day (shop closed / worker on leave).': 'छूटे दिन को छुट्टी बनाने के लिए उस पर दबाएँ।', 'Mark as off day': 'छुट्टी का दिन करें', 'Remove off day': 'छुट्टी हटाएँ', 'Reason (optional)': 'कारण (वैकल्पिक)', 'Needs you': 'आपके लिए काम', 'Approve': 'मंज़ूर करें', 'Open': 'खोलें', 'no AI check yet': 'अभी AI जाँच नहीं', 'paid back': 'वापस किए', 'returned': 'वापस किए', 'confirm you got it': 'पुष्टि करें कि मिल गए',
    'No': 'नहीं', 'Add': 'जोड़ें', 'Calendar': 'कैलेंडर', 'New plan draft waiting for your agreement': 'नई योजना आपकी सहमति का इंतज़ार कर रही है', 'recent days without AI check': 'हाल के दिन बिना AI जाँच',
    'All done ✓': 'सब हो गया ✓', 'profit, all businesses': 'मुनाफ़ा, सभी व्यापार', 'Goal': 'लक्ष्य', 'Ready to take': 'निकालने लायक', 'profit in shop': 'दुकान में मुनाफ़ा', 'All businesses & goal': 'सभी व्यापार और लक्ष्य',
    'Today': 'आज', 'Shop': 'दुकान', 'Grow': 'बढ़ें', 'More': 'और', 'Entries': 'एंट्री', 'Money': 'पैसे', 'Reports': 'रिपोर्ट', 'Next step': 'अगला क़दम', 'This week': 'इस हफ़्ते', 'places filled': 'जगहें भरी', 'options': 'विकल्प', 'shortlist': 'शॉर्टलिस्ट', 'checking': 'जाँच', 'decided': 'तय', 'running': 'चालू',
    'Task': 'काम', 'Add task': 'काम जोड़ें', 'anyone': 'कोई भी', 'Growth tasks this week': 'इस हफ़्ते के ग्रोथ काम', 'Tasks added': 'काम जोड़े',
    'Profit potential': 'मुनाफ़े की संभावना', 'Fits the budget': 'बजट में', 'Fits weekend time': 'वीकेंड के समय में', 'Low risk': 'कम जोखिम', 'you': 'आप', 'partner': 'साझेदार', 'discuss together': 'साथ में चर्चा करें', 'Your comment on this idea (one line):': 'इस विचार पर आपकी राय (एक लाइन):',
    'Someone else saved changes meanwhile. The page is updated - please redo your change.': 'इस बीच किसी और ने बदलाव सेव किए। पेज अपडेट हो गया - कृपया अपना बदलाव फिर से करें।',
    'Draft plan': 'योजना का मसौदा', 'Locked plan': 'तय योजना', 'I agree': 'मैं सहमत हूँ', 'Undo my agreement': 'सहमति वापस लें', 'Agreed': 'सहमत', 'nobody yet': 'अभी कोई नहीं',
    'Progress vs locked plan': 'तय योजना के मुक़ाबले प्रगति', 'plan says by now': 'योजना के अनुसार अब तक', 'started on time': 'समय पर शुरू', 'months late': 'महीने देर से', 'late by': 'देरी', 'planned': 'योजना में', 'dropped': 'छोड़ा', 'Plan history': 'योजना का इतिहास', 'Start month': 'शुरू होने का महीना', 'On track': 'सही रास्ते पर', 'Close': 'क़रीब', 'Behind': 'पीछे', 'Income now': 'अभी की आमदनी', 'Should be by now': 'अब तक होनी चाहिए', 'Next milestone': 'अगला पड़ाव', 'Milestones': 'पड़ाव', 'Roadmap': 'योजना का रास्ता',
    'Projected': 'अनुमानित', 'Businesses': 'व्यापार', 'businesses': 'व्यापार', 'Invest': 'निवेश', 'gap': 'कमी', 'Edit milestones': 'पड़ाव बदलें', 'Not scheduled': 'तारीख़ तय नहीं', 'Nothing scheduled.': 'कुछ तय नहीं।', 'Copy plan review': 'योजना समीक्षा कॉपी करें', 'Milestones set': 'पड़ाव तय', 'Scheduled': 'तय किया', 'Saved advice': 'सेव की गई सलाह', 'No saved advice for this topic yet.': 'इस विषय पर अभी कोई सलाह सेव नहीं।', 'Paste the FINAL block here': 'FINAL वाला जवाब यहाँ पेस्ट करें', 'Save final answer': 'अंतिम जवाब सेव करें', 'Places updated': 'जगहें अपडेट हुईं', 'New ideas added': 'नए विचार जोड़े', 'Family business': 'पारिवारिक व्यापार', 'Photocopy & online services': 'फोटोकॉपी और ऑनलाइन सेवाएँ', 'This month so far': 'इस महीने अब तक', 'last month': 'पिछला महीना', 'usual': 'सामान्य',
    'Monthly income (all businesses)': 'मासिक आमदनी (सभी व्यापार)', 'usual profit (no real figure entered)': 'सामान्य मुनाफ़ा (असली आँकड़ा नहीं डाला)', 'net profit after expenses': 'खर्च के बाद शुद्ध मुनाफ़ा', 'of the goal': 'लक्ष्य का',
    'Profit this month (₹)': 'इस महीने का मुनाफ़ा (₹)', 'Edit business': 'व्यापार बदलें', 'Usual monthly profit (₹)': 'सामान्य मासिक मुनाफ़ा (₹)', 'Add a small business': 'छोटा व्यापार जोड़ें', 'from Growth ideas': 'ग्रोथ विचारों से', 'Big goal': 'बड़ा लक्ष्य', 'Businesses running': 'चल रहे व्यापार', 'Income': 'आमदनी', 'per year': 'प्रति वर्ष', 'per month': 'प्रति माह', 'month': 'महीना', 'months': 'महीने', 'Ideas': 'विचार', 'Resources': 'संसाधन', 'Data health': 'डेटा की स्थिति',
    'Growth check (AI)': 'ग्रोथ जाँच (AI)', 'Copy growth check': 'ग्रोथ जाँच कॉपी करें', 'Save answer': 'जवाब सेव करें', 'Add idea': 'विचार जोड़ें', 'Add place': 'जगह जोड़ें', 'Places (land & shops)': 'जगहें (ज़मीन और दुकानें)', 'no history pasted': 'इतिहास पेस्ट नहीं', 'No transaction history pasted': 'लेन-देन इतिहास पेस्ट नहीं', 'Copy for AI – report': 'AI के लिए कॉपी – रिपोर्ट', 'Copy for AI – data': 'AI के लिए कॉपी – डेटा', 'Copy for AI – plan': 'AI के लिए कॉपी – योजना', 'Paste the AI answer here': 'AI का जवाब यहाँ पेस्ट करें',
    'Tap “Copy for AI – data”, paste into your AI chat, then copy its whole answer and paste it here.': '“AI के लिए कॉपी – डेटा” दबाएँ, AI चैट में पेस्ट करें, फिर उसका पूरा जवाब यहाँ पेस्ट करें।',
    'Could not read the AI answer. Make sure you used “Copy for AI – data” and pasted its full reply.': 'AI का जवाब पढ़ा नहीं जा सका। “AI के लिए कॉपी – डेटा” से बनाया जवाब पूरा पेस्ट करें।',
    'Copied ✓ – paste into ChatGPT / Claude, then paste its whole answer below.': 'कॉपी हो गया ✓ – ChatGPT / Claude में पेस्ट करें, फिर उसका पूरा जवाब नीचे पेस्ट करें।',
    'Uses the month chosen above. Tap “Copy for AI – plan”, paste into your AI chat, then paste its whole answer here (or write your own).': 'ऊपर चुना महीना इस्तेमाल होगा। “AI के लिए कॉपी – योजना” दबाएँ, AI चैट में पेस्ट करें, फिर उसका पूरा जवाब यहाँ पेस्ट करें (या खुद लिखें)।', '🛒 Customer asked, we did not have': '🛒 ग्राहक ने माँगा, हमारे पास नहीं था', 'Tap each time a customer asks for one of these': 'जब भी कोई ग्राहक इनमें से कुछ माँगे, एक बार दबाएँ', 'Other (type)': 'और कुछ (लिखें)', 'Clear': 'साफ़ करें',
    'Colour print': 'कलर प्रिंट', 'PAN card': 'पैन कार्ड', 'Passport photo': 'पासपोर्ट फोटो', 'Aadhaar update': 'आधार अपडेट', 'Customers asked for (this month)': 'ग्राहकों ने माँगा (इस महीने)', 'Customer asked, we did not have': 'ग्राहक ने माँगा, हमारे पास नहीं था', '🛒 Customer asked, we did not have (optional)': '🛒 ग्राहक ने माँगा, हमारे पास नहीं था (वैकल्पिक)', 'e.g. colour print, PAN card, passport photo': 'जैसे कलर प्रिंट, पैन कार्ड, पासपोर्ट फोटो',
    'AI result': 'AI नतीजा', 'Save AI result': 'AI नतीजा सेव करें', 'Replace AI result': 'AI नतीजा बदलें', 'check': 'जाँचें', 'expected': 'अनुमानित',
    'Month plan': 'महीने की योजना', 'Save plan': 'योजना सेव करें', "This month's plan": 'इस महीने की योजना',
    'SBI customers': 'SBI ग्राहक', 'Fino customers': 'Fino ग्राहक', 'Other work': 'दूसरे काम', 'MP Online services': 'MP Online सेवाएँ', 'MP commission ₹': 'MP कमीशन ₹', 'Bank charges ₹': 'बैंक चार्ज ₹', 'Internal moves': 'अंदरूनी ट्रांसफ़र', 'Expected ₹': 'अनुमानित ₹', 'Cash work ₹': 'नकद काम ₹', 'Month-end costs not logged for': 'महीने के खर्च नहीं लिखे गए', 'Month end: log': 'महीने का अंत: लिखें', 'Add expenses': 'खर्च जोड़ें',
    'Business review for AI': 'AI के लिए व्यापार समीक्षा', 'A full report with your shop profile, profit, costs, day patterns and questions. Paste it into ChatGPT / Claude for suggestions.': 'दुकान की जानकारी, मुनाफ़ा, खर्च, दिनों का पैटर्न और सवालों के साथ पूरी रिपोर्ट। सुझाव के लिए ChatGPT / Claude में पेस्ट करें।',
    'Whole year': 'पूरा साल', 'Preparing…': 'तैयार हो रहा है…', 'Downloaded.': 'डाउनलोड हो गया।', 'summary': 'सारांश', 'The current month cannot be deleted. Choose an earlier month.': 'चालू महीना नहीं हटाया जा सकता। पहले का महीना चुनें।', 'Saving monthly summaries…': 'मासिक सारांश सेव हो रहे हैं…',
    'Could not save monthly summaries, nothing was deleted': 'मासिक सारांश सेव नहीं हुए, कुछ नहीं हटाया गया', 'Monthly summaries saved. Deleted': 'मासिक सारांश सेव हुए। हटाया गया', 'Gross profit': 'कुल मुनाफ़ा (खर्च से पहले)', 'Net profit': 'शुद्ध मुनाफ़ा', 'after expenses, estimate': 'खर्च के बाद, अनुमान',
    'Gross profit = what the shop earned before expenses (estimated from daily balances). Net profit = gross profit − all expenses.': 'कुल मुनाफ़ा = खर्च से पहले दुकान की कमाई (रोज़ के बैलेंस से अनुमान)। शुद्ध मुनाफ़ा = कुल मुनाफ़ा − सारे खर्च।', 'My month': 'मेरा महीना', 'Shop target': 'दुकान का लक्ष्य', 'to go': 'बाकी', 'day': 'दिन', 'days': 'दिन', 'for': 'के लिए', 'days left': 'दिन बचे', 'Target reached!': 'लक्ष्य पूरा!',
    'On time': 'समय पर', 'entries by': 'एंट्री इतने बजे तक', 'Streak': 'लगातार', 'working days in a row': 'लगातार काम के दिन', 'Histories pasted': 'इतिहास पेस्ट किया', 'days with history': 'इतिहास वाले दिन',
    'Best day this month': 'इस महीने का सबसे अच्छा दिन', 'great work!': 'बहुत बढ़िया!', 'Target': 'लक्ष्य', 'My calendar': 'मेरा कैलेंडर', '₹10k float': '₹10k फ़्लोट', '₹10,000 working money': '₹10,000 काम का पैसा', 'Short by': 'कम है', 'Intact': 'पूरा है',
    'The shop has less than its working money. Profit taken or expenses went beyond earnings, or something is not logged.': 'दुकान में काम के पैसे से कम है। निकाला गया मुनाफ़ा या खर्च कमाई से ज़्यादा है, या कुछ लिखा नहीं गया।',
    'Working money': 'काम का पैसा', 'is all there.': 'पूरा है।', 'On top of it': 'इसके ऊपर', "owner's money": 'मालिक का पैसा', 'profit': 'मुनाफ़ा',
    'Where the money is sitting': 'पैसा कहाँ रखा है', 'Account': 'खाता', 'Change': 'बदलाव', 'Share': 'हिस्सा', 'Change is since the previous entry': 'बदलाव पिछली एंट्री से है',
    'Moves between accounts (e.g. SBI → MP Online wallet, ATM cash) change where the money sits but not the total.': 'खातों के बीच पैसे भेजने (जैसे SBI → MP Online वॉलेट, ATM नकद) से पैसा कहाँ है बदलता है, कुल नहीं।',
    'Day by day': 'रोज़ का हिसाब', '₹10k': '₹10k', 'Calendar': 'कैलेंडर', 'off': 'छुट्टी', 'due': 'बाकी', 'missed': 'छूटा', 'of': 'में से', 'working days logged': 'काम के दिन लिखे गए',
    'No entry yet today': 'आज की एंट्री अभी तक नहीं आई', 'Missed days': 'छूटे दिन', 'Review': 'जाँचें',
    'Mon': 'सोम', 'Tue': 'मंगल', 'Wed': 'बुध', 'Thu': 'गुरु', 'Fri': 'शुक्र', 'Sat': 'शनि', 'Sun': 'रवि', '👁 Worker view': '👁 कर्मचारी स्क्रीन', 'Owner preview of the worker screen': 'मालिक कर्मचारी की स्क्रीन देख रहे हैं', 'read-only': 'सिर्फ़ देखने के लिए', 'Back to owner': 'मालिक स्क्रीन पर वापस', 'Money in / out today': 'आज पैसे आए / गए', 'From work': 'काम से', "already in today's balances, not work": 'आज के बैलेंस में शामिल, काम की कमाई नहीं',
    'Where the money is': 'पैसा कहाँ है', "Owner's money": 'मालिक का पैसा', 'Profit': 'मुनाफ़ा', 'Lent out (not in total)': 'उधार दिए (कुल में नहीं)', 'Borrowed (in total)': 'उधार लिए (कुल में शामिल)',
    'This month': 'इस महीने', 'Profit earned': 'कमाया मुनाफ़ा', 'estimate, after expenses': 'अनुमान, खर्च के बाद', 'Day profit': 'दिन का मुनाफ़ा',
    '⬇️ Owner put money in': '⬇️ मालिक ने पैसे डाले', '⬆️ Owner took money back': '⬆️ मालिक ने पैसे वापस लिए', '⬆️ Lent to someone': '⬆️ किसी को उधार दिए', '⬇️ Borrowed from someone': '⬇️ किसी से उधार लिए',
    'Owner took some of his own money back. (Profit taken goes on the daily entry.)': 'मालिक ने अपने पैसे वापस लिए। (मुनाफ़ा दैनिक एंट्री में लिखें।)',
    'Downloads': 'डाउनलोड', 'How it is calculated': 'हिसाब कैसे होता है', 'Loans open': 'बाकी उधार', 'Owner money': 'मालिक का पैसा',
    "Owner's money in shop": 'दुकान में मालिक का पैसा', 'put in − taken back': 'डाले − वापस लिए', 'Profit in shop': 'दुकान में मुनाफ़ा', 'Owner took money back': 'मालिक ने पैसे वापस लिए',
    'Owner took some of his own money back out of the shop. (Profit is logged on the daily entry.)': 'मालिक ने अपने पैसे दुकान से वापस लिए। (मुनाफ़ा दैनिक एंट्री में लिखें।)',
    'Owner put his own money into the shop. Not profit.': 'मालिक ने अपने पैसे दुकान में डाले। यह मुनाफ़ा नहीं है।', 'Monday': 'सोमवार', 'Tuesday': 'मंगलवार', 'Wednesday': 'बुधवार', 'Thursday': 'गुरुवार', 'Friday': 'शुक्रवार', 'Saturday': 'शनिवार', 'Sunday': 'रविवार', 'Net with owner': 'मालिक के साथ कुल हिसाब', 'shop owes owner': 'दुकान को मालिक को देने हैं', 'owner owes shop': 'मालिक को दुकान को देने हैं',
    "Shop's own money": 'दुकान का अपना पैसा', 'Above float (profit)': 'फ़्लोट से ऊपर (मुनाफ़ा)', 'Above float': 'फ़्लोट से ऊपर',
    'Money in / out': 'पैसे लेन-देन', 'Non-owner': 'बाहरी व्यक्ति', 'Owner': 'मालिक', 'Shop gave money': 'दुकान ने पैसे दिए', 'Shop took money': 'दुकान ने पैसे लिए',
    'Owner took money': 'मालिक ने पैसे लिए', 'Owner put money in': 'मालिक ने पैसे डाले', 'Add a record': 'रिकॉर्ड जोड़ें', '+ Add record': '+ रिकॉर्ड जोड़ें',
    'Mark paid back': 'वापस कर दिया', 'Open': 'बाकी', 'Confirm': 'पुष्टि करें',
    'People owe shop': 'लोगों से लेना है', 'Shop owes people': 'लोगों को देना है', 'Shop owes owner': 'मालिक को देना है', 'Owner owes shop': 'मालिक से लेना है',
    'given, not returned': 'दिए, वापस नहीं मिले', 'taken, not paid back': 'लिए, वापस नहीं किए', 'owner put in': 'मालिक ने डाले', 'owner took, to put back': 'मालिक ने लिए, वापस डालने हैं',
    'Owed to shop': 'दुकान को मिलने हैं', 'Shop owes': 'दुकान को देने हैं', '🏦 Money in / out': '🏦 पैसे आए / गए',
    "Counts in that day's closing balances.": 'यह उसी दिन के बंद बैलेंस में गिना जाएगा।',
    'Shop money given to someone; it should come back.': 'दुकान के पैसे किसी को दिए; वापस आने चाहिए।',
    'Shop received money from someone; it must be paid back.': 'दुकान ने किसी से पैसे लिए; वापस करने हैं।',
    'Owner took shop money and will put it back.': 'मालिक ने दुकान के पैसे लिए, वापस डालेंगे।',
    'Owner put own money into the shop; shop will give it back later. Not profit.': 'मालिक ने अपने पैसे दुकान में डाले; बाद में वापस मिलेंगे। यह मुनाफ़ा नहीं है।',
    'Money that has to come back: shop gave to someone, or shop took from someone (owner or non-owner). When it is settled, tap the button on the record; the owner will confirm.': 'जो पैसे वापस आने/देने हैं: दुकान ने किसी को दिए, या किसी से लिए (मालिक या बाहरी)। हिसाब होने पर रिकॉर्ड का बटन दबाएँ; मालिक पुष्टि करेंगे।',
    'Profit taken out': 'निकाला गया मुनाफ़ा', 'Profit you took home after this closing.': 'बंद करने के बाद आपने जो मुनाफ़ा घर ले गए।',
    'Save profit taken': 'मुनाफ़ा सेव करें', 'Money added / removed': 'डाले / निकाले गए पैसे',
    'Your own money put into the shop, or moved out (e.g. to another bank). Not profit.': 'दुकान में डाले गए अपने पैसे, या बाहर भेजे गए (जैसे दूसरे बैंक में)। यह मुनाफ़ा नहीं है।',
    'Type': 'प्रकार', 'Added to shop (+)': 'दुकान में डाले (+)', 'Removed from shop (−)': 'दुकान से निकाले (−)',
    'Save money added / removed': 'डाले / निकाले पैसे सेव करें', 'Enter 0 or more.': '0 या ज़्यादा भरें।',
    'Profit taken / money added': 'मुनाफ़ा / डाले गए पैसे', 'After this closing': 'इस दिन बंद करने के बाद', 'All days': 'सभी दिन',
    'Closing': 'बंद होने पर बैलेंस', '💰 Profit taken': '💰 निकाला गया मुनाफ़ा', '🏦 Money added / removed': '🏦 डाले / निकाले गए पैसे',
    '⟳ Refresh': '⟳ रीफ़्रेश', 'Date given': 'किस तारीख को दिया', 'Given on (date)': 'दिया गया (तारीख)', 'Returned on (date, if returned)': 'वापस मिला (तारीख, अगर मिला)'
  };
  window.LANG = lang;
  window.T = s => (lang === 'hi' && D[s]) || s;
  function tr(root) {
    if (lang !== 'hi' || !root) return;
    const nodes = [];
    if (root.nodeType === 3) nodes.push(root);
    else if (root.nodeType === 1) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) nodes.push(n);
      [root, ...root.querySelectorAll('[placeholder]')].forEach(e => {
        const p = e.getAttribute && e.getAttribute('placeholder');
        if (p && D[p]) e.setAttribute('placeholder', D[p]);
      });
    }
    nodes.forEach(n => { const s = n.nodeValue, t = s.trim(); if (t && D[t]) n.nodeValue = s.replace(t, D[t]); });
  }
  const btn = document.getElementById('langBtn');
  if (btn) {
    btn.textContent = lang === 'hi' ? 'English' : 'हिंदी';
    btn.onclick = () => { try { localStorage.setItem('lang', lang === 'hi' ? 'en' : 'hi'); } catch (e) {} location.reload(); };
  }
  if (lang === 'hi') {
    document.documentElement.lang = 'hi';
    tr(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(tr))).observe(document.body, { childList: true, subtree: true });
  }
})();
