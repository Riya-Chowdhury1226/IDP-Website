/* ================================================================
   EduBridge AI Chatbot v2.0 — "EduBot"
   A Modern, Context-Aware Study Abroad Assistant
   Powered by Gemini AI with Smart Fallbacks
   ================================================================
   Behaviors implemented:
   ✅ Proactive, non-intrusive greeting (once per session)
   ✅ Context-aware (knows current page, user, country)
   ✅ Session memory & conversation history
   ✅ Quick action chips (dynamic per page)
   ✅ Typing indicators & fast responses
   ✅ Human handoff & exit options
   ✅ Privacy-respecting
   ✅ Multilingual hint
   ✅ Encourages, doesn't pressure
   ✅ Dark glassmorphism premium UI
   ================================================================ */
(function () {
    'use strict';

    // --- Configuration ---
    const GEMINI_API_KEY = 'AIzaSyAzqHYWM4zK9rHTtnxh2tBXQkIB3NPoXyY';
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

    // --- State ---
    let conversationHistory = [];
    let isOpen = false;
    let hasGreeted = sessionStorage.getItem('edubot_greeted') === '1';
    let idleTimer = null;
    let messageCount = 0;
    let isWaitingForResponse = false;
    let lastTopic = null; // Track last discussed topic for follow-ups

    // --- Context Detection ---
    const getPageContext = () => {
        const title = document.title || '';
        const desc = document.querySelector('meta[name="description"]')?.content || '';
        const path = window.location.pathname.toLowerCase();
        const h1 = document.querySelector('h1')?.textContent?.trim() || '';

        // Detect page category
        let category = 'general';
        if (path.includes('uk') || title.toLowerCase().includes('uk')) category = 'uk';
        else if (path.includes('usa') || title.toLowerCase().includes('usa')) category = 'usa';
        else if (path.includes('canada') || title.toLowerCase().includes('canada')) category = 'canada';
        else if (path.includes('australia') || title.toLowerCase().includes('australia')) category = 'australia';
        else if (path.includes('ielts')) category = 'ielts';
        else if (path.includes('scholarship')) category = 'scholarship';
        else if (path.includes('visa')) category = 'visa';
        else if (path.includes('dashboard')) category = 'dashboard';
        else if (path.includes('cost') || path.includes('loan')) category = 'finance';
        else if (path.includes('course') || path.includes('find-course')) category = 'courses';
        else if (path.includes('university') || path.includes('compare')) category = 'university';
        else if (path.includes('contact') || path.includes('about')) category = 'support';
        else if (path.includes('enrolled')) category = 'enrolled';

        return {
            title: title.split('|')[0].trim() || title.split('-')[0].trim(),
            description: desc,
            category,
            heading: h1,
            path
        };
    };

    const getUserInfo = () => {
        try {
            const userData = JSON.parse(localStorage.getItem('user') || '{}');
            return {
                name: userData.first_name || localStorage.getItem('userName') || null,
                email: userData.email || null,
                isLoggedIn: !!(userData.first_name || userData.email)
            };
        } catch {
            return { name: null, email: null, isLoggedIn: false };
        }
    };

    // --- System Prompt (Dynamic) ---
    const buildSystemPrompt = () => {
        const ctx = getPageContext();
        const user = getUserInfo();
        const greeting = user.name ? `The student's name is ${user.name}.` : 'The student has not logged in yet.';

        return `You are EduBot, a friendly and expert study abroad counselor at EduBridge Bangladesh.

CURRENT CONTEXT:
- Student is on the page: "${ctx.title}"
- Page category: ${ctx.category}
- ${greeting}
- User location: Bangladesh

YOUR PERSONALITY:
- Warm, professional, encouraging — like a friendly senior who genuinely cares
- Never robotic, never pushy, never salesy
- Use emojis sparingly (1-2 per message max)
- Keep responses under 120 words unless the topic genuinely requires more

RESPONSE RULES:
1. **Be Direct**: Answer the question first, then offer context
2. **Be Structured**: Use bullet points (•) and **bold** for key data
3. **Be Actionable**: Always end with a clear next step or question
4. **Be Context-Aware**: If the user is on a specific country page, focus on that country
5. **Be Honest**: If unsure, say "I'd recommend checking with a senior counselor for the most accurate info."
6. **Offer Human Help**: If the user seems confused after 2-3 messages, gently offer to connect with a counselor
7. **Never Repeat Questions**: Remember conversation context
8. **Never Pressure**: Guide gently, respect user decisions
9. **Privacy First**: Never ask for sensitive data (passport numbers, bank details)

KEY DATA POINTS:
- IELTS minimums: USA 6.0-6.5, UK 6.0-6.5, Canada 6.0-6.5, Australia 6.5-7.0
- Main intakes: Fall (Sept), Spring (Jan), some Summer
- Tuition ranges: USA $20k-$60k/yr, UK £12k-£25k/yr, Canada CAD$15k-$35k/yr, Australia AUD$20k-$45k/yr
- EduBridge services: Free counseling, Application support, Visa guidance, IELTS prep, Scholarship search
- Contact: support@edubridge.bd, +880 1234 567890, WhatsApp available`;
    };

    // --- Quick Actions (Dynamic per Page) ---
    const getQuickActions = () => {
        const ctx = getPageContext();
        const user = getUserInfo();

        const pageActions = {
            uk: [
                { icon: '🇬🇧', text: 'UK visa process' },
                { icon: '💸', text: 'UK living costs' },
                { icon: '🎓', text: 'Top UK universities' },
                { icon: '📋', text: 'UK requirements' }
            ],
            usa: [
                { icon: '🇺🇸', text: 'US scholarships' },
                { icon: '🛫', text: 'F1 visa guide' },
                { icon: '💰', text: 'USA tuition costs' },
                { icon: '🏫', text: 'Top US colleges' }
            ],
            canada: [
                { icon: '🇨🇦', text: 'Canada SDS stream' },
                { icon: '🍁', text: 'PGWP eligibility' },
                { icon: '🎓', text: 'Top Canadian colleges' },
                { icon: '💵', text: 'Canada costs' }
            ],
            australia: [
                { icon: '🇦🇺', text: 'Australia visa 500' },
                { icon: '🌏', text: 'Living in Australia' },
                { icon: '🎓', text: 'Group of Eight unis' },
                { icon: '💰', text: 'Scholarship options' }
            ],
            ielts: [
                { icon: '📝', text: 'IELTS score needed' },
                { icon: '📖', text: 'Preparation tips' },
                { icon: '📅', text: 'Test dates near me' },
                { icon: '🎯', text: 'Band score guide' }
            ],
            scholarship: [
                { icon: '🏆', text: 'Fully funded options' },
                { icon: '📉', text: 'Low tuition programs' },
                { icon: '📝', text: 'How to apply' },
                { icon: '🔍', text: 'Eligibility check' }
            ],
            visa: [
                { icon: '🛫', text: 'Visa requirements' },
                { icon: '📋', text: 'Document checklist' },
                { icon: '⏱️', text: 'Processing times' },
                { icon: '✅', text: 'Success tips' }
            ],
            finance: [
                { icon: '💰', text: 'Budget planning' },
                { icon: '🏦', text: 'Education loans' },
                { icon: '💸', text: 'Living expenses' },
                { icon: '🎓', text: 'Affordable programs' }
            ],
            courses: [
                { icon: '🔍', text: 'How to search' },
                { icon: '📈', text: 'Popular programs' },
                { icon: '🎓', text: 'Course comparison' },
                { icon: '💡', text: 'Career guidance' }
            ],
            dashboard: [
                { icon: '📊', text: 'My progress' },
                { icon: '📅', text: 'Upcoming deadlines' },
                { icon: '🎯', text: 'Next steps' },
                { icon: '📋', text: 'Complete my profile' }
            ]
        };

        const actions = pageActions[ctx.category] || [
            { icon: '🎓', text: 'How to apply?' },
            { icon: '📝', text: 'IELTS requirements' },
            { icon: '💰', text: 'Scholarship options' },
            { icon: '🌏', text: 'Study destinations' }
        ];

        // Always add human help
        actions.push({ icon: '👤', text: 'Talk to a counselor' });

        return actions;
    };

    // --- Fallback Knowledge Base ---
    const fallbackDB = {
        admissions: {
            keywords: ['admission', 'apply', 'application', 'requirement', 'eligible', 'eligibility', 'how to apply'],
            response: `📋 **Admission Steps:**

• **Choose a Course** — Use our Find Courses page
• **Check Eligibility** — Typically GPA 3.0+ & IELTS 6.0+
• **Prepare Documents** — Transcripts, Passport, SOP, LOR
• **Submit Application** — Through our portal or directly

👉 Would you like help checking your eligibility for a specific country?`
        },
        ielts: {
            keywords: ['ielts', 'english test', 'score', 'toefl', 'pte', 'language test', 'band'],
            response: `📝 **IELTS Score Requirements:**

• **USA / Canada** — 6.5 overall (no band below 6.0)
• **UK** — 6.0 to 6.5 (depends on university)
• **Australia** — 6.5+ (some programs need 7.0)

💡 **Tip:** Take our free IELTS Mock Test to assess where you stand!

👉 Want to know the requirement for a specific university?`
        },
        uk: {
            keywords: ['uk', 'united kingdom', 'london', 'britain', 'england', 'scotland'],
            response: `🇬🇧 **Study in the UK:**

• **Masters Duration** — Just 1 year (save time & money!)
• **Post-Study Work** — 2-year PSW visa
• **IELTS Required** — 6.0 minimum
• **Tuition** — £12,000 - £25,000/year

👉 Want me to suggest UK universities for your field?`
        },
        usa: {
            keywords: ['usa', 'united states', 'america', 'us universities', 'f1'],
            response: `🇺🇸 **Study in the USA:**

• **World's Top Universities** — Harvard, MIT, Stanford
• **OPT Work Visa** — 1-3 years post-study
• **IELTS/TOEFL** — 6.5+ / 80+
• **Tuition** — $20,000 - $60,000/year

👉 Interested in USA scholarships? I can help you explore options!`
        },
        canada: {
            keywords: ['canada', 'canadian', 'toronto', 'vancouver', 'pgwp', 'SDS'],
            response: `🇨🇦 **Study in Canada:**

• **PGWP** — Up to 3 years post-study work permit
• **SDS Stream** — Faster visa processing for Bangladeshis
• **IELTS** — 6.0-6.5 required
• **Tuition** — CAD $15,000 - $35,000/year

👉 Want to know about the SDS visa stream in detail?`
        },
        australia: {
            keywords: ['australia', 'australian', 'sydney', 'melbourne', 'group of eight'],
            response: `🇦🇺 **Study in Australia:**

• **Post-Study Work** — 2-4 years depending on degree
• **Group of Eight** — World-class research universities
• **IELTS** — 6.5+ required
• **Tuition** — AUD $20,000 - $45,000/year

👉 Want me to find universities that match your budget?`
        },
        scholarship: {
            keywords: ['scholarship', 'funding', 'financial aid', 'free', 'tuition waiver', 'stipend'],
            response: `🏆 **Scholarship Options:**

• **Fully Funded** — Chevening (UK), Fulbright (USA), Endeavour (AU)
• **Partial** — University-specific merit awards
• **Need-Based** — Financial aid applications

💡 Many deadlines are 6-8 months before intake.

👉 Use our Scholarship Finder tool for personalized results!`
        },
        visa: {
            keywords: ['visa', 'student visa', 'visa process', 'embassy', 'consulate'],
            response: `🛫 **Visa Guidance:**

• **Documents Needed** — Offer letter, Financial proof, IELTS, Passport
• **Processing Time** — 2-8 weeks (varies by country)
• **Success Rate** — 95% with EduBridge guidance

👉 Want a country-specific visa checklist?`
        },
        cost: {
            keywords: ['cost', 'expense', 'budget', 'affordable', 'cheap', 'tuition fee', 'living cost'],
            response: `💰 **Study Abroad Costs (Approximate):**

• **USA** — $25,000 - $60,000/year (tuition + living)
• **UK** — £18,000 - £35,000/year
• **Canada** — CAD $20,000 - $40,000/year
• **Australia** — AUD $25,000 - $50,000/year

💡 Germany & some EU countries offer low/no tuition!

👉 Try our Cost Calculator for a detailed breakdown.`
        },
        human: {
            keywords: ['human', 'agent', 'counselor', 'person', 'talk to', 'support', 'real person', 'connect me', 'call', 'phone'],
            response: `👤 **I'll help connect you!**

You can reach our expert counselors through:

• 📞 **Call:** +880 1234 567890
• 💬 **WhatsApp:** +880 1234 567890
• 📧 **Email:** support@edubridge.bd
• 📅 **Book Free Session:** Available on your Dashboard

Our counselors are available **Sun-Thu, 10 AM - 6 PM (BST)**.

You're in great hands! 🤝`
        },
        greeting: {
            keywords: ['hello', 'hi', 'hey', 'start', 'help', 'assalamu', 'salam'],
            response: null // Generated dynamically
        }
    };

    // --- Deep Knowledge for Follow-ups ---
    const deepKnowledge = {
        cost: {
            more: `💰 **Detailed Cost Breakdown:**\n\n**USA:**\n• Tuition: $20,000-$55,000/yr\n• Living: $10,000-$18,000/yr\n• Health Insurance: $1,500-$2,500/yr\n\n**UK:**\n• Tuition: £12,000-£25,000/yr\n• Living (London): £12,000-£15,000/yr\n• Living (outside): £9,000-£12,000/yr\n\n**Canada:**\n• Tuition: CAD $15,000-$35,000/yr\n• Living: CAD $10,000-$15,000/yr\n\n**Australia:**\n• Tuition: AUD $20,000-$45,000/yr\n• Living: AUD $21,000/yr (govt. requirement)\n\n💡 Many universities offer **payment plans** and **part-time work** is allowed in most countries.\n\n👉 Which country's costs would you like me to break down further?`,
            countries: {
                usa: `🇺🇸 **USA Costs in Detail:**\n\n• **Tuition (Public):** $10,000-$30,000/yr\n• **Tuition (Private):** $30,000-$55,000/yr\n• **Room & Board:** $10,000-$15,000/yr\n• **Books & Supplies:** $1,000-$1,200/yr\n• **Health Insurance:** $1,500-$2,500/yr\n• **Personal Expenses:** $2,000-$3,000/yr\n\n💡 **Funding Options:** Assistantships, Scholarships, On-campus jobs (20hrs/wk)\n\n👉 Want to explore USA scholarship options?`,
                uk: `🇬🇧 **UK Costs in Detail:**\n\n• **Tuition (Masters):** £12,000-£25,000\n• **London Living:** £1,300+/month\n• **Outside London:** £900-£1,200/month\n• **NHS Surcharge:** £470/yr\n• **Visa Fee:** £363\n\n💡 **Funding:** Chevening Scholarship, Commonwealth, University bursaries\n\n👉 Want to check scholarship eligibility?`,
                canada: `🇨🇦 **Canada Costs in Detail:**\n\n• **Tuition (UG):** CAD $15,000-$30,000/yr\n• **Tuition (PG):** CAD $15,000-$35,000/yr\n• **Living:** CAD $800-$1,500/month\n• **Health Insurance:** Varies by province\n• **Books:** CAD $1,000/yr\n\n💡 **Work:** 20hrs/wk during study, full-time during breaks\n\n👉 Interested in the SDS stream for faster processing?`,
                australia: `🇦🇺 **Australia Costs in Detail:**\n\n• **Tuition:** AUD $20,000-$45,000/yr\n• **Living (Govt. minimum):** AUD $21,041/yr\n• **OSHC Insurance:** AUD $500-$600/yr\n• **Visa Fee:** AUD $710\n\n💡 **Work:** 48hrs/fortnight during study, unlimited during breaks\n\n👉 Want to check Group of Eight university fees?`
            }
        },
        visa: {
            more: `🛫 **Country-Specific Visa Checklists:**\n\nWhich country's visa process would you like to know about?\n\n• 🇺🇸 **USA** — F1 Student Visa\n• 🇬🇧 **UK** — Tier 4 Student Visa\n• 🇨🇦 **Canada** — Study Permit (SDS/Regular)\n• 🇦🇺 **Australia** — Subclass 500\n\nJust tell me the country!`,
            countries: {
                usa: `🇺🇸 **USA F1 Visa Checklist:**\n\n✅ **Documents Required:**\n• Valid Passport (6+ months validity)\n• I-20 Form from university\n• DS-160 Confirmation\n• SEVIS Fee Receipt ($350)\n• Financial documents (bank statements)\n• IELTS/TOEFL scores\n• Offer letter\n• Passport-size photos\n\n🗓️ **Processing:** 3-5 weeks after interview\n💰 **Visa Fee:** $185\n\n👉 Need help preparing for the visa interview?`,
                uk: `🇬🇧 **UK Student Visa Checklist:**\n\n✅ **Documents Required:**\n• Valid Passport\n• CAS (Confirmation of Acceptance)\n• Financial evidence (28 days)\n• IELTS/English proof\n• TB Test Certificate\n• Passport photos\n\n🗓️ **Processing:** 3-4 weeks\n💰 **Fees:** £363 + £470/yr NHS surcharge\n\n👉 Want tips for financial documentation?`,
                canada: `🇨🇦 **Canada Study Permit Checklist:**\n\n✅ **SDS Stream (Faster):**\n• IELTS 6.0+ (all bands)\n• GIC Certificate ($10,000)\n• Medical exam\n• Letter of Acceptance\n• Tuition payment proof\n\n✅ **Regular Stream:**\n• Letter of Acceptance\n• Financial proof\n• Medical exam (if required)\n\n🗓️ **Processing:** SDS: 20 days, Regular: 8-12 weeks\n\n👉 Want me to explain GIC in detail?`,
                australia: `🇦🇺 **Australia Visa 500 Checklist:**\n\n✅ **Documents Required:**\n• CoE (Confirmation of Enrolment)\n• GTE Statement\n• Financial capacity proof (AUD $21,041/yr)\n• OSHC Health Insurance\n• IELTS scores\n• Police clearance\n• Medical examination\n\n🗓️ **Processing:** 4-6 weeks\n💰 **Visa Fee:** AUD $710\n\n👉 Need help with the GTE statement?`
            }
        },
        ielts: {
            more: `📝 **IELTS Complete Guide:**\n\n**Test Format:**\n• **Listening:** 30 mins, 40 questions\n• **Reading:** 60 mins, 40 questions\n• **Writing:** 60 mins, 2 tasks\n• **Speaking:** 11-14 mins, face-to-face\n\n**Score Range:** 0-9 bands\n\n**Preparation Tips:**\n• Practice daily for at least 1 hour\n• Focus on weak areas first\n• Take mock tests regularly\n• Use official Cambridge materials\n\n💡 EduBridge offers free IELTS mock tests!\n\n👉 Want to try a mock test now?`
        },
        scholarship: {
            more: `🏆 **Top Scholarships for Bangladeshi Students:**\n\n**Fully Funded:**\n• 🇬🇧 **Chevening** — Covers everything (Jan deadline)\n• 🇺🇸 **Fulbright** — Graduate studies\n• 🇦🇺 **Australia Awards** — Full scholarship\n• 🇨🇦 **Vanier CGS** — $50,000/yr for PhD\n\n**Partial Scholarships:**\n• Most universities offer 10-50% tuition waivers\n• Merit-based: GPA 3.5+, IELTS 7.0+\n• Need-based: Financial documentation required\n\n**Application Tips:**\n• Apply 6-8 months before deadline\n• Strong SOP is critical\n• Get good recommendation letters\n\n👉 Use our Scholarship Finder for matches!`
        },
        admissions: {
            more: `📋 **Complete Application Guide:**\n\n**Step 1: Choose Your Path**\n• Decide country, course, and budget\n• Research university rankings\n\n**Step 2: Prepare Documents**\n• Academic transcripts (attested)\n• IELTS/TOEFL scores\n• Statement of Purpose (SOP)\n• 2-3 Recommendation Letters (LOR)\n• CV/Resume\n• Passport copy\n• Financial documents\n\n**Step 3: Apply**\n• Most universities accept online\n• Application fee: $50-$100\n• Apply to 3-5 universities (mix of reach & safe)\n\n**Step 4: After Offer**\n• Accept the offer\n• Pay deposit\n• Apply for visa\n\n👉 Want help with your SOP or choosing universities?`
        }
    };

    // --- Smart Fallback (Context-Aware) ---
    function getFallbackResponse(input) {
        const lower = input.toLowerCase().trim();
        const ctx = getPageContext();

        // 1. Handle conversational follow-ups: "yes", "more", "tell me more"
        const isFollowUp = /^(yes|yeah|yep|sure|ok|okay|please|more|tell me more|go ahead|continue|detail|details|elaborate|explain)$/i.test(lower) ||
            lower.includes('tell me more') || lower.includes('more about') || lower.includes('yes please') ||
            lower.includes('go on') || lower.includes('more detail') || lower.includes('explain more');

        if (isFollowUp && lastTopic) {
            const deep = deepKnowledge[lastTopic];
            if (deep) {
                // Check if we can drill into a country
                if (deep.countries && ctx.category && deep.countries[ctx.category]) {
                    return deep.countries[ctx.category];
                }
                if (deep.more) return deep.more;
            }
            // Generic follow-up for unknown deep topic
            return `Great question! Here's what I'd suggest:\n\n• 📞 **Call our counselors** for the most detailed, personalized guidance\n• 📧 Email: support@edubridge.bd\n• 💬 WhatsApp: +880 1234 567890\n\nThey can provide specific information tailored to your situation.`;
        }

        // 2. Handle greetings
        if (/^(hi|hello|hey|hola|salam|assalamu|good morning|good evening|good afternoon)$/i.test(lower) || lower.length <= 3) {
            const user = getUserInfo();
            const name = user.name ? ` ${user.name}` : '';
            lastTopic = null;
            return `Hey${name}! What can I help you with today?`;
        }

        // 3. Handle "thank you" / goodbye
        if (/thank|thanks|thx|bye|goodbye|see you/i.test(lower)) {
            return `You're welcome! I'm here whenever you need help. Good luck with your journey! 🎓`;
        }

        // 4. Handle country-specific visa checklist requests
        if (lower.includes('visa') && lower.includes('checklist') || lower.includes('visa') && (lower.includes('usa') || lower.includes('uk') || lower.includes('canada') || lower.includes('australia'))) {
            const country = lower.includes('usa') || lower.includes('america') ? 'usa' :
                lower.includes('uk') || lower.includes('britain') ? 'uk' :
                    lower.includes('canada') ? 'canada' :
                        lower.includes('australia') ? 'australia' : null;
            if (country && deepKnowledge.visa.countries[country]) {
                lastTopic = 'visa';
                return deepKnowledge.visa.countries[country];
            }
            lastTopic = 'visa';
            return deepKnowledge.visa.more;
        }

        // 5. Check topic-level matches and set lastTopic
        for (const [key, data] of Object.entries(fallbackDB)) {
            if (key === 'greeting') continue;
            if (data.keywords.some(kw => lower.includes(kw))) {
                lastTopic = key;
                return data.response;
            }
        }

        // 6. Try page context if no keyword match
        if (ctx.category !== 'general') {
            // Use page context to give relevant info
            const contextResponses = {
                uk: fallbackDB.uk.response,
                usa: fallbackDB.usa.response,
                canada: fallbackDB.canada.response,
                australia: fallbackDB.australia.response,
                ielts: fallbackDB.ielts.response,
                scholarship: fallbackDB.scholarship.response,
                visa: fallbackDB.visa.response,
                finance: fallbackDB.cost.response
            };
            if (contextResponses[ctx.category]) {
                lastTopic = ctx.category === 'finance' ? 'cost' : ctx.category;
                return contextResponses[ctx.category];
            }
        }

        // 7. Smart generic response (not just a dump)
        lastTopic = null;
        return `I'd love to help! Pick a topic below, or just tell me what you're curious about.`;
    }

    // --- Gemini API ---
    async function callGeminiAPI(userMessage) {
        const systemPrompt = buildSystemPrompt();

        // Build proper alternating user/model contents array
        // Start with system prompt as first user turn
        const contents = [
            { role: 'user', parts: [{ text: systemPrompt + '\n\nPlease respond as EduBot. Be concise and helpful.' }] },
            { role: 'model', parts: [{ text: 'Understood! I am EduBot, ready to help with study abroad questions.' }] }
        ];

        // Add recent conversation history (properly alternating)
        const recent = conversationHistory.slice(-8);
        for (const msg of recent) {
            contents.push({ role: msg.role, parts: msg.parts });
        }

        // Add current user message
        contents.push({ role: 'user', parts: [{ text: userMessage }] });

        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000);

            const response = await fetch(GEMINI_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal,
                body: JSON.stringify({
                    contents,
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 350
                    }
                })
            });

            clearTimeout(timeout);

            if (!response.ok) throw new Error(`API ${response.status}`);

            const data = await response.json();
            if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
                const botText = data.candidates[0].content.parts[0].text;
                // Store in history for context
                conversationHistory.push({ role: 'user', parts: [{ text: userMessage }] });
                conversationHistory.push({ role: 'model', parts: [{ text: botText }] });
                if (conversationHistory.length > 14) {
                    conversationHistory = conversationHistory.slice(-14);
                }
                return botText;
            }
            throw new Error('Invalid response');
        } catch (err) {
            console.warn('[EduBot] API fallback:', err.message);
            return getFallbackResponse(userMessage);
        }
    }

    // --- Message Formatting ---
    function formatMsg(text) {
        if (!text) return '';

        // Normalize all newline variants to \n
        let formatted = text.replace(/\\n/g, '\n').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

        // Apply markdown-style formatting
        formatted = formatted
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/• /g, '<span class="edubot-bullet">•</span> ');

        // Split into sections by double newlines to create visual dividers
        const sections = formatted.split(/\n\n+/);

        if (sections.length > 1) {
            // Wrap each section and convert internal single newlines to <br>
            return sections.map(sec =>
                `<div class="edubot-section">${sec.trim().replace(/\n/g, '<br>')}</div>`
            ).join('');
        } else {
            // Single section, just convert newlines
            return formatted.replace(/\n/g, '<br>');
        }
    }

    // --- DOM Helpers ---
    function $(sel) { return document.querySelector(sel); }
    function $$(sel) { return document.querySelectorAll(sel); }

    function addMessage(text, isUser, animate = true) {
        const container = $('#edubot-messages');
        if (!container) return;

        messageCount++;

        // Check if previous message was from the same sender (for avatar grouping)
        const allMsgs = container.querySelectorAll('.edubot-msg');
        const lastMsg = allMsgs.length > 0 ? allMsgs[allMsgs.length - 1] : null;
        const lastWasUser = lastMsg && lastMsg.classList.contains('edubot-msg-user');
        const lastWasBot = lastMsg && lastMsg.classList.contains('edubot-msg-bot');
        const isGrouped = (isUser && lastWasUser) || (!isUser && lastWasBot);

        const msg = document.createElement('div');
        msg.className = `edubot-msg ${isUser ? 'edubot-msg-user' : 'edubot-msg-bot'}${animate ? ' edubot-msg-animate' : ''}${isGrouped ? ' edubot-msg-grouped' : ''}`;

        const avatarIcon = isUser ? 'fa-user' : 'fa-robot';
        const avatarClass = isUser ? 'edubot-avatar-user' : 'edubot-avatar-bot';

        msg.innerHTML = `
            <div class="edubot-avatar ${avatarClass}">
                <i class="fas ${avatarIcon}"></i>
            </div>
            <div class="edubot-bubble ${isUser ? 'edubot-bubble-user' : 'edubot-bubble-bot'}">
                ${formatMsg(text)}
            </div>
        `;

        container.appendChild(msg);

        // Add subtle relative timestamp for non-grouped messages
        if (!isGrouped) {
            const ts = document.createElement('div');
            ts.className = 'edubot-timestamp';
            ts.style.textAlign = isUser ? 'right' : 'left';
            ts.textContent = 'just now';
            ts.dataset.time = Date.now();
            container.appendChild(ts);
        }

        requestAnimationFrame(() => {
            container.scrollTop = container.scrollHeight;
        });

        // After 3 bot messages without human offer, add one
        if (!isUser && messageCount >= 6 && messageCount % 4 === 0) {
            setTimeout(() => addHumanHelpHint(), 1000);
        }
    }

    function addHumanHelpHint() {
        const container = $('#edubot-messages');
        if (!container) return;

        const hint = document.createElement('div');
        hint.className = 'edubot-human-hint edubot-msg-animate';
        hint.innerHTML = `
            <i class="fas fa-headset"></i>
            <span>Need more help? <button onclick="EduChatbot.sendQuick('Talk to a counselor')" class="edubot-hint-btn">Talk to a counselor</button></span>
        `;
        container.appendChild(hint);
        container.scrollTop = container.scrollHeight;
    }

    function showTyping() {
        const container = $('#edubot-messages');
        if (!container) return;

        const typing = document.createElement('div');
        typing.className = 'edubot-msg edubot-msg-bot edubot-msg-animate';
        typing.id = 'edubot-typing';
        typing.innerHTML = `
            <div class="edubot-avatar edubot-avatar-bot">
                <i class="fas fa-robot"></i>
            </div>
            <div class="edubot-bubble edubot-bubble-bot">
                <div class="edubot-typing">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        container.appendChild(typing);
        container.scrollTop = container.scrollHeight;
    }

    function removeTyping() {
        const el = $('#edubot-typing');
        if (el) el.remove();
    }

    function renderQuickActions() {
        const messagesContainer = $('#edubot-messages');
        if (!messagesContainer) return;

        // Remove any existing inline actions
        const existing = messagesContainer.querySelectorAll('.edubot-inline-actions');
        existing.forEach(el => el.remove());

        // Topic-specific follow-up chips
        const topicFollowUps = {
            visa: [
                { icon: '🇺🇸', text: 'USA F1 visa steps' },
                { icon: '🇬🇧', text: 'UK student visa' },
                { icon: '🇨🇦', text: 'Canada SDS stream' },
                { icon: '🇦🇺', text: 'Australia visa 500' }
            ],
            cost: [
                { icon: '🇺🇸', text: 'USA cost breakdown' },
                { icon: '🇬🇧', text: 'UK cost breakdown' },
                { icon: '🇨🇦', text: 'Canada cost breakdown' },
                { icon: '💡', text: 'Affordable countries' }
            ],
            scholarship: [
                { icon: '🏆', text: 'Fully funded options' },
                { icon: '📋', text: 'Application tips' },
                { icon: '🗓️', text: 'Upcoming deadlines' }
            ],
            ielts: [
                { icon: '📖', text: 'Preparation tips' },
                { icon: '🎯', text: 'Score requirements' },
                { icon: '📝', text: 'Take mock test' }
            ],
            admissions: [
                { icon: '📄', text: 'SOP writing tips' },
                { icon: '📋', text: 'Required documents' },
                { icon: '🏫', text: 'University selection' }
            ],
            uk: [
                { icon: '💰', text: 'UK tuition costs' },
                { icon: '🛫', text: 'UK visa process' },
                { icon: '🏆', text: 'UK scholarships' }
            ],
            usa: [
                { icon: '💰', text: 'USA tuition costs' },
                { icon: '🛫', text: 'F1 visa process' },
                { icon: '🏆', text: 'USA scholarships' }
            ],
            canada: [
                { icon: '💰', text: 'Canada study costs' },
                { icon: '🛫', text: 'Canada study permit' },
                { icon: '🏆', text: 'Canada scholarships' }
            ],
            australia: [
                { icon: '💰', text: 'Australia study costs' },
                { icon: '🛫', text: 'Australia visa 500' },
                { icon: '🏆', text: 'Australia scholarships' }
            ]
        };

        let actions;
        if (lastTopic && topicFollowUps[lastTopic]) {
            actions = [...topicFollowUps[lastTopic], { icon: '👤', text: 'Talk to a counselor' }];
        } else {
            actions = getQuickActions();
        }

        // Create inline action container inside messages
        const inlineDiv = document.createElement('div');
        inlineDiv.className = 'edubot-inline-actions';
        inlineDiv.innerHTML = actions.map(a =>
            `<button class="edubot-chip" onclick="EduChatbot.sendQuick('${a.text.replace(/'/g, "\\'")}')">${a.icon} ${a.text}</button>`
        ).join('');
        messagesContainer.appendChild(inlineDiv);

        requestAnimationFrame(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        });

        updatePlaceholder();
    }

    function hideQuickActions() {
        // Remove inline actions from messages
        const messagesContainer = $('#edubot-messages');
        if (messagesContainer) {
            const existing = messagesContainer.querySelectorAll('.edubot-inline-actions');
            existing.forEach(el => el.remove());
        }
    }

    function updatePlaceholder() {
        const input = $('#edubot-input');
        if (!input) return;
        const ctx = getPageContext();
        const placeholders = {
            visa: 'Ask about visa requirements...',
            uk: 'Ask about studying in the UK...',
            usa: 'Ask about studying in the USA...',
            canada: 'Ask about studying in Canada...',
            australia: 'Ask about studying in Australia...',
            ielts: 'Ask about IELTS preparation...',
            scholarship: 'Ask about scholarships...',
            finance: 'Ask about costs & budget...',
            courses: 'Search for courses...',
            dashboard: 'How can I help you today?',
            enrolled: 'Ask about your enrolled courses...'
        };
        input.placeholder = placeholders[ctx.category] || 'Ask me anything about studying abroad...';
    }

    // --- Welcome Message ---
    function getWelcomeMessage() {
        const ctx = getPageContext();
        const user = getUserInfo();
        const name = user.name ? user.name : '';
        const greet = name ? `Hi ${name}!` : 'Hi there!';

        const pageHints = {
            uk: `I can help with UK universities, costs, and visa process.`,
            usa: `I can help with US admissions, scholarships, and F1 visa.`,
            canada: `I can help with the SDS stream, PGWP, and programs.`,
            australia: `I can help with visa 500, Group of Eight, and costs.`,
            ielts: `Need tips on IELTS prep, scoring, or test dates?`,
            scholarship: `I can help find scholarships that match your profile.`,
            visa: `I can walk you through your visa checklist and process.`,
            finance: `I can help estimate costs and find funding options.`,
            courses: `Tell me your field and I'll help find the right course.`,
            dashboard: `Welcome back! How can I help today?`,
            enrolled: `Need help with your enrolled courses?`
        };

        const hint = pageHints[ctx.category] || `I can help with admissions, scholarships, IELTS, visa, and more.`;

        return `${greet} ${hint}`;
    }

    // --- Proactive Greeting (Non-Intrusive) ---
    function showProactiveGreeting() {
        if (hasGreeted) return;

        // Show a subtle notification badge on the toggle button after 5 seconds
        setTimeout(() => {
            if (isOpen || hasGreeted) return;
            const badge = $('#edubot-notif-badge');
            if (badge) {
                badge.style.display = 'flex';
                badge.textContent = '1';
            }

            // Show a mini toast after 8 seconds (non-blocking)
            setTimeout(() => {
                if (isOpen || hasGreeted) return;
                showMiniToast();
            }, 3000);
        }, 5000);
    }

    function showMiniToast() {
        const existing = $('#edubot-mini-toast');
        if (existing) existing.remove();

        const ctx = getPageContext();
        const user = getUserInfo();
        const name = user.name ? `, ${user.name}` : '';

        const toastTexts = {
            uk: `Need help with UK admissions${name}? 🇬🇧`,
            usa: `Questions about studying in the USA${name}? 🇺🇸`,
            canada: `Exploring Canada${name}? I can help! 🇨🇦`,
            ielts: `Need IELTS tips${name}? 📝`,
            scholarship: `Looking for scholarships${name}? 🏆`,
            general: `Need help with admissions or deadlines${name}? 👋`
        };

        const text = toastTexts[ctx.category] || toastTexts.general;

        const toast = document.createElement('div');
        toast.id = 'edubot-mini-toast';
        toast.className = 'edubot-mini-toast edubot-toast-animate';
        toast.innerHTML = `
            <div class="edubot-toast-content">
                <div class="edubot-toast-avatar"><i class="fas fa-robot"></i></div>
                <span>${text}</span>
                <button class="edubot-toast-close" onclick="document.getElementById('edubot-mini-toast').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        toast.addEventListener('click', (e) => {
            if (e.target.closest('.edubot-toast-close')) return;
            toast.remove();
            EduChatbot.toggle();
        });

        const widget = $('#edubot-widget');
        if (widget) widget.appendChild(toast);

        // Auto-dismiss after 8 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.classList.add('edubot-toast-exit');
                setTimeout(() => toast.remove(), 400);
            }
        }, 8000);
    }

    // --- Inject CSS ---
    function injectCSS() {
        // Load external CSS
        if (!document.getElementById('edubot-styles')) {
            const link = document.createElement('link');
            link.id = 'edubot-styles';
            link.rel = 'stylesheet';
            // Determine correct path based on current page location
            const isInPages = window.location.pathname.includes('/pages/');
            link.href = (isInPages ? '../assets/css/chatbot-v3.css' : 'assets/css/chatbot-v3.css') + '?v=4.0.' + Date.now();
            document.head.appendChild(link);
        }
    }

    // --- Create HTML ---
    function createWidget() {
        injectCSS();

        const widget = document.createElement('div');
        widget.id = 'edubot-widget';
        widget.innerHTML = `
            <!-- Chat Panel -->
            <div class="edubot-panel" id="edubot-panel">
                <!-- Header -->
                <div class="edubot-header">
                    <div class="edubot-header-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="edubot-header-info">
                        <h4>
                            EduBridge AI
                            <span class="edubot-header-badge">v4.0</span>
                        </h4>
                        <div class="edubot-header-status">
                            <span class="edubot-status-dot"></span>
                            Online • Expert Support
                        </div>
                    </div>
                    <div class="edubot-header-actions">
                        <button class="edubot-header-btn" onclick="EduChatbot.clearHistory()" title="Clear history">
                            <i class="fas fa-rotate-left"></i>
                        </button>
                        <button class="edubot-header-btn" onclick="EduChatbot.toggle()" title="Close chat">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <!-- Messages Area -->
                <div class="edubot-messages" id="edubot-messages"></div>

                <!-- Action Chips Container -->
                <div class="edubot-quick-actions" id="edubot-quick-actions" style="display:none;"></div>

                <!-- Modern Input Area -->
                <div class="edubot-input-area">
                    <div class="edubot-input-wrapper">
                        <input
                            type="text"
                            id="edubot-input"
                            class="edubot-input"
                            placeholder="Type your message here..."
                            autocomplete="off"
                        >
                        <button class="edubot-send-btn" id="edubot-send">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>

                <!-- Privacy Footer -->
                <div class="edubot-footer">
                    <i class="fas fa-shield-halved"></i> Secured by EduBridge AI
                </div>
            </div>

            <!-- Main Toggle Button -->
            <button class="edubot-toggle" id="edubot-toggle">
                <div class="edubot-pulse"></div>
                <div class="edubot-toggle-icon">
                    <i class="fas fa-comment-dots"></i>
                </div>
                <span class="edubot-notif-badge" id="edubot-notif-badge"></span>
            </button>
        `;
        document.body.appendChild(widget);

        // Event Listeners
        const toggleBtn = $('#edubot-toggle');
        const sendBtn = $('#edubot-send');
        const input = $('#edubot-input');

        if (toggleBtn) toggleBtn.addEventListener('click', () => EduChatbot.toggle());
        if (sendBtn) sendBtn.addEventListener('click', () => EduChatbot.send());
        if (input) {
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    EduChatbot.send();
                }
            });
        }

        // Proactive greeting
        showProactiveGreeting();
    }

    // --- Public API ---
    window.EduChatbot = {
        toggle() {
            const panel = $('#edubot-panel');
            const toggle = $('#edubot-toggle');
            const badge = $('#edubot-notif-badge');
            const toast = $('#edubot-mini-toast');

            if (!panel) return;

            if (isOpen) {
                // Close with animation
                panel.classList.add('closing');
                setTimeout(() => {
                    panel.classList.remove('open', 'closing');
                    isOpen = false;
                    if (toggle) toggle.classList.remove('active');
                }, 250);
            } else {
                // Open
                panel.classList.add('open');
                panel.classList.remove('closing');
                isOpen = true;
                if (toggle) toggle.classList.add('active');
                if (badge) badge.style.display = 'none';
                if (toast) toast.remove();

                // Welcome message on first open
                const messages = $('#edubot-messages');
                if (messages && messages.children.length === 0) {
                    addMessage(getWelcomeMessage(), false);
                    renderQuickActions();

                    // Mark as greeted
                    hasGreeted = true;
                    sessionStorage.setItem('edubot_greeted', '1');
                }

                // Focus input
                setTimeout(() => {
                    const input = $('#edubot-input');
                    if (input) input.focus();
                }, 350);
            }
        },

        async send() {
            if (isWaitingForResponse) return;

            const input = $('#edubot-input');
            if (!input) return;

            const text = input.value.trim();
            if (!text) return;

            // Add user message
            addMessage(text, true);
            input.value = '';
            hideQuickActions();

            // Disable input while processing
            isWaitingForResponse = true;
            input.disabled = true;
            const sendBtn = $('#edubot-send');
            if (sendBtn) sendBtn.disabled = true;

            // Show typing
            showTyping();

            try {
                const response = await callGeminiAPI(text);
                removeTyping();
                addMessage(response, false);
            } catch (err) {
                removeTyping();
                addMessage("I'm having a connectivity issue. Let me try offline mode...", false);
                setTimeout(() => {
                    addMessage(getFallbackResponse(text), false);
                }, 500);
            }

            // Re-enable
            isWaitingForResponse = false;
            input.disabled = false;
            if (sendBtn) sendBtn.disabled = false;
            input.focus();

            // Re-show quick actions after bot response
            renderQuickActions();
        },

        sendQuick(text) {
            // Special handling for counselor
            if (text.toLowerCase().includes('counselor') || text.toLowerCase().includes('human')) {
                addMessage(text, true);
                hideQuickActions();
                showTyping();
                setTimeout(() => {
                    removeTyping();
                    addMessage(fallbackDB.human.response, false);
                }, 800);
                return;
            }

            const input = $('#edubot-input');
            if (input) input.value = text;
            this.send();
        },

        clearHistory() {
            conversationHistory = [];
            messageCount = 0;
            const container = $('#edubot-messages');
            if (container) container.innerHTML = '';

            addMessage("Chat cleared! 🧹 How can I help you?", false);
            renderQuickActions();
        }
    };

    // --- Initialize ---
    function init() {
        // Avoid double init
        if (document.getElementById('edubot-widget')) return;
        createWidget();

        // Update relative timestamps every 30s
        setInterval(() => {
            const timestamps = document.querySelectorAll('.edubot-timestamp[data-time]');
            timestamps.forEach(ts => {
                const elapsed = Date.now() - parseInt(ts.dataset.time);
                const mins = Math.floor(elapsed / 60000);
                const hrs = Math.floor(elapsed / 3600000);
                if (mins < 1) ts.textContent = 'just now';
                else if (mins < 60) ts.textContent = `${mins}m ago`;
                else ts.textContent = `${hrs}h ago`;
            });
        }, 30000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
