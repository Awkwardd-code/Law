window.ANWESHON_ADMIN_DATA = {
    version: 1,
    stats: {
        overview: [
            { label: "Published articles", value: "248", change: "+12.4%", note: "vs. last month", icon: "article" },
            { label: "Editorial queue", value: "18", change: "6 urgent", note: "awaiting review", icon: "inbox", tone: "amber" },
            { label: "Community members", value: "12.8k", change: "+8.2%", note: "this month", icon: "users" },
            { label: "Monthly readers", value: "84.6k", change: "+16.7%", note: "unique visitors", icon: "chart" }
        ],
        newsletter: [
            { label: "Subscribers", value: "8,420", change: "+6.8%", note: "this month", icon: "mail" },
            { label: "Open rate", value: "42.6%", change: "+2.1%", note: "vs. previous issue", icon: "eye" },
            { label: "Click rate", value: "8.3%", change: "+0.7%", note: "vs. previous issue", icon: "chart" }
        ],
        analytics: [
            { label: "Unique readers", value: "84,620", change: "+16.7%", note: "compared to last month", icon: "users" },
            { label: "Article reads", value: "126,408", change: "+12.4%", note: "compared to last month", icon: "article" },
            { label: "Avg. reading time", value: "6m 42s", change: "+0.8%", note: "compared to last month", icon: "clock" },
            { label: "Returning readers", value: "38.2%", change: "+4.1%", note: "compared to last month", icon: "repeat" }
        ]
    },
    articles: [
        { id: "art-1", title: "The Right to Privacy in a Data-Driven Society", author: "Ayesha Rahman", category: "Human Rights", status: "Published", date: "May 24, 2025", views: 8420, cover: "green", image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80", summary: "A practical look at the balance between personal privacy and public interest." },
        { id: "art-2", title: "Understanding Constitutional Remedies", author: "Farhan Kabir", category: "Constitutional Law", status: "In review", date: "May 23, 2025", views: 0, cover: "blue", image: "https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=900&q=80", summary: "How constitutional remedies protect fundamental rights in practice." },
        { id: "art-3", title: "A Citizen's Guide to Consumer Protection", author: "Nusrat Jahan", category: "Consumer Rights", status: "Draft", date: "May 22, 2025", views: 0, cover: "gold", image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80", summary: "Everyday steps consumers can take when a product or service fails." },
        { id: "art-4", title: "Climate Justice and the Law", author: "Rafiq Hasan", category: "Environmental Law", status: "Published", date: "May 21, 2025", views: 6240, cover: "rose", image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80", summary: "The legal frameworks shaping climate accountability around the world." },
        { id: "art-5", title: "What Makes a Fair Workplace?", author: "Samira Chowdhury", category: "Labour Rights", status: "Scheduled", date: "May 20, 2025", views: 0, cover: "blue", image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80", summary: "A clear introduction to workplace fairness, safety, and equal treatment." },
        { id: "art-6", title: "Access to Justice Beyond the Courtroom", author: "Imran Hossain", category: "Access to Justice", status: "Published", date: "May 18, 2025", views: 4790, cover: "green", image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80", summary: "Community-led pathways that help make legal support more accessible." },
        { id: "art-7", title: "Digital Evidence: A Plain-Language Primer", author: "Ayesha Rahman", category: "Technology & Law", status: "In review", date: "May 17, 2025", views: 0, cover: "gold", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80", summary: "What courts and practitioners consider when evaluating digital evidence." },
        { id: "art-8", title: "The Right to Information, Explained", author: "Nusrat Jahan", category: "Public Law", status: "Published", date: "May 15, 2025", views: 3910, cover: "rose", image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80", summary: "How access-to-information laws can strengthen public accountability." }
    ],
    topics: [
        { id: "topic-1", name: "Human Rights", slug: "human-rights", count: 42, status: "Active" },
        { id: "topic-2", name: "Constitutional Law", slug: "constitutional-law", count: 36, status: "Active" },
        { id: "topic-3", name: "Technology & Law", slug: "technology-law", count: 28, status: "Active" },
        { id: "topic-4", name: "Environmental Law", slug: "environmental-law", count: 21, status: "Active" },
        { id: "topic-5", name: "Labour Rights", slug: "labour-rights", count: 18, status: "Active" },
        { id: "topic-6", name: "Consumer Rights", slug: "consumer-rights", count: 15, status: "Active" },
        { id: "topic-7", name: "Public Law", slug: "public-law", count: 13, status: "Active" },
        { id: "topic-8", name: "Access to Justice", slug: "access-to-justice", count: 11, status: "Active" }
    ],
    authors: [
        { id: "author-1", name: "Ayesha Rahman", email: "ayesha.rahman@example.test", specialty: "Human rights & technology", articles: 18, status: "Active", initials: "AR", color: "green", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "author-2", name: "Farhan Kabir", email: "farhan.kabir@example.test", specialty: "Constitutional law", articles: 12, status: "Active", initials: "FK", color: "blue", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "author-3", name: "Nusrat Jahan", email: "nusrat.jahan@example.test", specialty: "Consumer & public law", articles: 9, status: "Pending", initials: "NJ", color: "gold", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "author-4", name: "Rafiq Hasan", email: "rafiq.hasan@example.test", specialty: "Climate justice", articles: 7, status: "Active", initials: "RH", color: "rose", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "author-5", name: "Samira Chowdhury", email: "samira.chowdhury@example.test", specialty: "Labour rights", articles: 6, status: "Active", initials: "SC", color: "blue", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "author-6", name: "Imran Hossain", email: "imran.hossain@example.test", specialty: "Access to justice", articles: 5, status: "Invited", initials: "IH", color: "green", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" }
    ],
    members: [
        { id: "member-1", name: "Maliha Tasnim", email: "maliha.tasnim@example.test", joined: "May 24, 2025", contributions: 14, status: "Active", initials: "MT", color: "rose", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "member-2", name: "Arif Mahmud", email: "arif.mahmud@example.test", joined: "May 22, 2025", contributions: 8, status: "Active", initials: "AM", color: "blue", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "member-3", name: "Tanvir Islam", email: "tanvir.islam@example.test", joined: "May 21, 2025", contributions: 2, status: "Active", initials: "TI", color: "green", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "member-4", name: "Sharmeen Akter", email: "sharmeen.akter@example.test", joined: "May 19, 2025", contributions: 0, status: "Active", initials: "SA", color: "gold", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "member-5", name: "Rezaul Karim", email: "rezaul.karim@example.test", joined: "May 17, 2025", contributions: 4, status: "Suspended", initials: "RK", color: "blue", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" }
    ],
    reports: [
        { id: "report-1", title: "A discussion about access to legal aid", author: "Tanvir Islam", reason: "Possible personal information", type: "Discussion", date: "12 min ago", status: "Flagged" },
        { id: "report-2", title: "Comment on “Climate Justice and the Law”", author: "Rezaul Karim", reason: "Reported as off-topic", type: "Comment", date: "38 min ago", status: "Flagged" },
        { id: "report-3", title: "Community introduction", author: "Maliha Tasnim", reason: "Automated review complete", type: "Post", date: "2 hours ago", status: "Resolved" },
        { id: "report-4", title: "Question about tenant rights", author: "Arif Mahmud", reason: "Awaiting moderator review", type: "Discussion", date: "Yesterday", status: "Pending" }
    ],
    messages: [
        { id: "message-1", name: "Maliha Tasnim", email: "maliha.tasnim@example.test", subject: "Contributing an article", preview: "I would love to write about digital rights and the new policy changes. Could you share the submission guidelines?", date: "10:42 AM", status: "Unread", initials: "MT", color: "rose", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "message-2", name: "Arif Mahmud", email: "arif.mahmud@example.test", subject: "Correction to a resource", preview: "I noticed a citation link in the consumer protection guide is no longer working.", date: "9:18 AM", status: "Unread", initials: "AM", color: "blue", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "message-3", name: "Leena Das", email: "leena.das@example.test", subject: "Community partnership", preview: "Our legal clinic is interested in sharing accessible explainers with your readers.", date: "Yesterday", status: "Replied", initials: "LD", color: "gold", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" },
        { id: "message-4", name: "Omar Siddiqui", email: "omar.siddiqui@example.test", subject: "Newsletter feedback", preview: "The monthly reading list has been very useful. Thank you to the editorial team.", date: "May 22", status: "Replied", initials: "OS", color: "green", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&crop=faces&w=120&h=120&q=80" }
    ],
    campaigns: [
        { id: "campaign-1", title: "The May legal reading list", audience: "All subscribers", sent: "May 23, 2025", status: "Sent", openRate: "42.6%", clicks: "8.3%" },
        { id: "campaign-2", title: "Your rights at work", audience: "Labour rights readers", sent: "May 16, 2025", status: "Sent", openRate: "39.2%", clicks: "7.1%" },
        { id: "campaign-3", title: "Digital privacy: a starter guide", audience: "All subscribers", sent: "May 30, 2025", status: "Scheduled", openRate: "—", clicks: "—" }
    ],
    announcements: [
        { id: "announcement-1", title: "New: our guide to digital privacy", audience: "All members", date: "May 24, 2025", status: "Published" },
        { id: "announcement-2", title: "Join the community conversation on climate justice", audience: "Readers interested in environment", date: "May 28, 2025", status: "Scheduled" },
        { id: "announcement-3", title: "Contributor submissions are open", audience: "Authors", date: "May 20, 2025", status: "Published" }
    ],
    featured: ["art-1", "art-4", "art-6"],
    analytics: {
        labels: ["May 1", "May 5", "May 9", "May 13", "May 17", "May 21", "May 25", "May 29"],
        values: [38, 51, 45, 68, 61, 77, 70, 92],
        categories: [
            { name: "Human Rights", value: 76 },
            { name: "Constitutional Law", value: 61 },
            { name: "Technology & Law", value: 54 },
            { name: "Environmental Law", value: 43 }
        ]
    },
    roles: [
        { name: "Administrator", overview: true, articles: true, community: true, settings: true },
        { name: "Editor", overview: true, articles: true, community: true, settings: false },
        { name: "Author", overview: true, articles: "own", community: false, settings: false },
        { name: "Community moderator", overview: true, articles: false, community: true, settings: false }
    ],
    audit: [
        { actor: "Sadia Ahmed", action: "approved an article", target: "The Right to Privacy in a Data-Driven Society", time: "Today, 10:18 AM" },
        { actor: "Editorial team", action: "scheduled a newsletter", target: "Digital privacy: a starter guide", time: "Today, 9:42 AM" },
        { actor: "Sadia Ahmed", action: "updated a topic description", target: "Technology & Law", time: "Yesterday, 4:12 PM" },
        { actor: "Nadia Karim", action: "resolved a community report", target: "Community introduction", time: "Yesterday, 2:30 PM" },
        { actor: "Editorial team", action: "published an announcement", target: "Contributor submissions are open", time: "May 20, 2025" }
    ]
};
