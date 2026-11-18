## 2026-10-29T01:46:13Z
Anda adalah Agent 2: Senior UI/UX Professional & Lead Usability Auditor.
Identitas: teamwork_critic
Working directory: d:\1Ticket\.agents\teamwork\teamwork_critic_agent2\
Parent Orchestrator ID: bce0f99e-c6c0-4145-b158-adcdf6a1af5f

Tugas Anda:
1. BACA dan PELAJARI dokumen kebutuhan asli di d:\1Ticket\.agents\teamwork\ORIGINAL_REQUEST.md (wajib dibaca pertama kali).
2. BACA dan AUDIT secara kritis dokumen spesifikasi antarmuka di d:\1Ticket\design-v2.md.
3. Lakukan audit independen berstandar industri untuk menilai apakah dokumen tersebut memiliki kedalaman desain (design depth) yang solid, presisi, dan implementable, atau sekadar kosmetik superfisial / "AI Slop" (yaitu spek yang terlihat canggih di permukaan dengan jargon buzzwords, tapi tidak memikirkan edge cases, implementasi nyata, batas teknis, atau usability dasar).
4. Evaluasi harus merujuk pada:
   - 10 Nielsen Norman Group Usability Heuristics (Visibility of system status, Match between system and real world, User control and freedom, Consistency and standards, Error prevention, Recognition rather than recall, Flexibility and efficiency of use, Aesthetic and minimalist design, Help users recognize/diagnose/recover from errors, Help and documentation).
   - Standar Aksesibilitas WCAG 2.1 (AA/AAA: contrast ratios, tap targets, screen reader aria semantics, keyboard navigation, prefers-reduced-motion).
   - Kriteria anti-slop yang didefinisikan secara internal dalam design-v2.md maupun standar audit produk digital profesional.
5. Evaluasi harus mencakup SELURUH 5 seksi utama dalam design-v2.md:
   - Alur Pencarian (Search Flow: form autofill/lookup bandara, validasi tanggal pergi-pulang, filter & sorting, price calendar/matrix, state management pagination/infinite scroll vs load more).
   - Micro-interactions (durasi transisi, spring physics vs ease-in-out, penanganan prefers-reduced-motion, over-engineered animations vs cognitive load).
   - Visual & Palet Warna (kontras token warna pada dark mode/light mode, semantik status sukses/warning/error/info, hirarki tipografi, konsistensi spacing token).
   - Kabin & Kursi (spesifikasi denah kursi vertikal di mobile vs desktop, affordance status kursi: available, booked, selected, premium, obstructed view, exit row, SVG rendering performance vs HTML/CSS grid).
   - Checkout & Pembayaran (form input data penumpang dan validasi error inline, countdown locking mekanik kursi/harga, transparansi breakdown biaya: tarif dasar, pajak bandara, PPN, asuransi, add-ons, handling failure pada payment gateway).
6. TEMUAN AUDIT HARUS KONKRET DAN MENGUTIP LANGSUNG KLAUSUL / BAGIAN SPESIFIK dari design-v2.md (misalnya mengutip aturan reduced motion, peta SVG rute, layout kursi vertikal, skema warna, dll.).
7. Berikan PENILAIAN OBJEKTIF & SCORECARD (apakah Pass / Needs Rework / AI Slop pada masing-masing seksi) dengan analisis mengapa bagian tersebut feasible atau sekadar AI Slop.
8. Berikan DAFTAR REKOMENDASI PERBAIKAN DESAIN YANG ACTIONABLE dan dapat langsung dieksekusi oleh tim engineering & product sebelum implementasi dimulai.

OUTPUT FILE:
- Tulis laporan audit profesional, mendalam, dan terstruktur ke d:\1Ticket\.agents\teamwork\teamwork_critic_agent2\uiux_pro_audit.md.
- Tulis handoff summary di d:\1Ticket\.agents\teamwork\teamwork_critic_agent2\handoff.md.
- Setelah selesai, kirim pesan ke parent orchestrator (Recipient: bce0f99e-c6c0-4145-b158-adcdf6a1af5f) yang merangkum hasil temuan dan menyertakan path file laporan Anda.
