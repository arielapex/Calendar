(function () {
    'use strict';

    // ── Team Members ──────────────────────────────────────────────
    const TEAM_MEMBERS = [
        { id: 'alice', name: 'Alice Johnson', color: '#4a6cf7' },
        { id: 'bob', name: 'Bob Smith', color: '#38b2ac' },
        { id: 'carol', name: 'Carol Williams', color: '#ed8936' },
        { id: 'dave', name: 'Dave Brown', color: '#9f7aea' },
        { id: 'eve', name: 'Eve Davis', color: '#e53e3e' },
        { id: 'frank', name: 'Frank Miller', color: '#48bb78' },
    ];

    const MONTH_NAMES = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ];

    const DAY_ABBR = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    const STORAGE_KEY = 'teamCalendar2026Events';

    // ── Sample Events ─────────────────────────────────────────────
    const SAMPLE_EVENTS = [
        { id: '1', title: 'Q1 Planning', date: '2026-01-05', endDate: '', time: '09:00', endTime: '11:00', member: 'alice', type: 'meeting', description: 'Quarterly planning meeting for Q1 goals and OKRs.' },
        { id: '2', title: 'Sprint Kickoff', date: '2026-01-12', endDate: '', time: '10:00', endTime: '11:00', member: 'bob', type: 'meeting', description: 'Sprint 1 kickoff and task assignments.' },
        { id: '3', title: 'Design Review', date: '2026-01-20', endDate: '', time: '14:00', endTime: '15:30', member: 'carol', type: 'meeting', description: 'Review new UI/UX designs for the dashboard.' },
        { id: '4', title: 'Project Alpha Deadline', date: '2026-02-15', endDate: '', time: '', endTime: '', member: 'dave', type: 'deadline', description: 'Final deliverables due for Project Alpha.' },
        { id: '5', title: 'Team Building', date: '2026-02-20', endDate: '', time: '13:00', endTime: '17:00', member: 'alice', type: 'other', description: 'Off-site team building activity.' },
        { id: '6', title: 'PTO - Vacation', date: '2026-03-09', endDate: '2026-03-13', time: '', endTime: '', member: 'eve', type: 'pto', description: 'Spring break vacation.' },
        { id: '7', title: 'Product Launch', date: '2026-03-25', endDate: '', time: '09:00', endTime: '', member: 'frank', type: 'milestone', description: 'Official product launch day.' },
        { id: '8', title: 'Q2 Planning', date: '2026-04-06', endDate: '', time: '09:00', endTime: '11:00', member: 'alice', type: 'meeting', description: 'Quarterly planning for Q2.' },
        { id: '9', title: 'Conference Talk', date: '2026-04-15', endDate: '2026-04-17', time: '', endTime: '', member: 'bob', type: 'other', description: 'Presenting at TechConf 2026.' },
        { id: '10', title: 'Mid-Year Review', date: '2026-06-15', endDate: '', time: '10:00', endTime: '12:00', member: 'alice', type: 'meeting', description: 'Mid-year performance reviews.' },
        { id: '11', title: 'Summer PTO', date: '2026-07-06', endDate: '2026-07-17', time: '', endTime: '', member: 'carol', type: 'pto', description: 'Summer vacation.' },
        { id: '12', title: 'Hackathon', date: '2026-08-10', endDate: '2026-08-12', time: '09:00', endTime: '18:00', member: 'dave', type: 'other', description: 'Internal hackathon.' },
        { id: '13', title: 'Q3 Deadline', date: '2026-09-30', endDate: '', time: '', endTime: '', member: 'eve', type: 'deadline', description: 'End of Q3 deliverables.' },
        { id: '14', title: 'Company Retreat', date: '2026-10-12', endDate: '2026-10-14', time: '', endTime: '', member: 'frank', type: 'other', description: 'Annual company retreat.' },
        { id: '15', title: 'Holiday Party', date: '2026-12-18', endDate: '', time: '17:00', endTime: '21:00', member: 'alice', type: 'other', description: 'End of year holiday celebration.' },
        { id: '16', title: 'Year-End Review', date: '2026-12-21', endDate: '', time: '10:00', endTime: '12:00', member: 'alice', type: 'meeting', description: 'Annual review and 2027 preview.' },
    ];

    // ── State ─────────────────────────────────────────────────────
    let currentMonth = new Date().getMonth();       // 0-11
    let currentView = 'month';
    let selectedDate = null;
    let editingEventId = null;
    let filterMember = 'all';

    // ── Persistence ───────────────────────────────────────────────
    function loadEvents() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        saveEvents(SAMPLE_EVENTS);
        return SAMPLE_EVENTS;
    }

    function saveEvents(events) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    }

    let events = loadEvents();

    // ── Helpers ───────────────────────────────────────────────────
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    function toDateStr(y, m, d) {
        return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }

    function parseDateStr(str) {
        const [y, m, d] = str.split('-').map(Number);
        return new Date(y, m - 1, d);
    }

    function formatTime(t) {
        if (!t) return '';
        const [h, m] = t.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hour = h % 12 || 12;
        return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
    }

    function formatDateDisplay(dateStr) {
        const d = parseDateStr(dateStr);
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return `${dayNames[d.getDay()]}, ${MONTH_NAMES[d.getMonth()]} ${d.getDate()}, 2026`;
    }

    function getEventsForDate(dateStr) {
        return events.filter(function (ev) {
            if (filterMember !== 'all' && ev.member !== filterMember) return false;
            if (ev.endDate) {
                return dateStr >= ev.date && dateStr <= ev.endDate;
            }
            return ev.date === dateStr;
        });
    }

    function getMemberById(id) {
        return TEAM_MEMBERS.find(function (m) { return m.id === id; });
    }

    function getMemberColor(memberId) {
        var m = getMemberById(memberId);
        return m ? m.color : '#586069';
    }

    // ── DOM References ────────────────────────────────────────────
    var calendarDays = document.getElementById('calendar-days');
    var monthLabel = document.getElementById('current-month-label');
    var prevBtn = document.getElementById('prev-btn');
    var nextBtn = document.getElementById('next-btn');
    var todayBtn = document.getElementById('today-btn');
    var memberFilter = document.getElementById('member-filter');
    var addEventBtn = document.getElementById('add-event-btn');
    var monthView = document.getElementById('month-view');
    var yearView = document.getElementById('year-view');
    var yearGrid = document.getElementById('year-grid');
    var viewBtns = document.querySelectorAll('.view-btn');
    var sidebar = document.getElementById('sidebar');
    var sidebarDate = document.getElementById('sidebar-date');
    var sidebarEvents = document.getElementById('sidebar-events');
    var closeSidebar = document.getElementById('close-sidebar');
    var sidebarAddEvent = document.getElementById('sidebar-add-event');
    var modal = document.getElementById('event-modal');
    var modalTitle = document.getElementById('modal-title');
    var closeModal = document.getElementById('close-modal');
    var cancelModal = document.getElementById('cancel-modal');
    var eventForm = document.getElementById('event-form');
    var deleteBtn = document.getElementById('delete-event-btn');

    // ── Populate Member Filter ────────────────────────────────────
    function populateMemberSelects() {
        var filterHtml = '<option value="all">All Members</option>';
        var memberHtml = '';
        TEAM_MEMBERS.forEach(function (m) {
            filterHtml += '<option value="' + m.id + '">' + m.name + '</option>';
            memberHtml += '<option value="' + m.id + '">' + m.name + '</option>';
        });
        memberFilter.innerHTML = filterHtml;
        document.getElementById('event-member').innerHTML = memberHtml;
    }

    // ── Render Month View ─────────────────────────────────────────
    function renderMonth() {
        var year = 2026;
        var month = currentMonth;
        monthLabel.textContent = MONTH_NAMES[month] + ' 2026';

        var firstDay = new Date(year, month, 1).getDay();
        var daysInMonth = new Date(year, month + 1, 0).getDate();
        var prevMonthDays = new Date(year, month, 0).getDate();

        var today = new Date();
        var todayStr = (today.getFullYear() === 2026)
            ? toDateStr(2026, today.getMonth(), today.getDate())
            : '';

        var html = '';

        // Previous month trailing days
        for (var i = firstDay - 1; i >= 0; i--) {
            var day = prevMonthDays - i;
            var prevMonth = month - 1;
            var prevYear = year;
            if (prevMonth < 0) { prevMonth = 11; prevYear = year - 1; }
            var dateStr = toDateStr(prevYear, prevMonth, day);
            html += '<div class="day-cell other-month" data-date="' + dateStr + '">';
            html += '<span class="day-number">' + day + '</span>';
            html += '</div>';
        }

        // Current month days
        for (var d = 1; d <= daysInMonth; d++) {
            var dateStr = toDateStr(year, month, d);
            var dayOfWeek = new Date(year, month, d).getDay();
            var classes = 'day-cell';
            if (dayOfWeek === 0 || dayOfWeek === 6) classes += ' weekend';
            if (dateStr === todayStr) classes += ' today';

            var dayEvents = getEventsForDate(dateStr);

            html += '<div class="' + classes + '" data-date="' + dateStr + '">';
            html += '<span class="day-number">' + d + '</span>';
            html += '<div class="day-events">';

            var maxShow = 3;
            dayEvents.slice(0, maxShow).forEach(function (ev) {
                html += '<div class="event-chip type-' + ev.type + '" data-member="' + ev.member + '" data-id="' + ev.id + '" style="background:' + getMemberColor(ev.member) + ';">';
                html += ev.title;
                html += '</div>';
            });

            if (dayEvents.length > maxShow) {
                html += '<div class="more-events">+' + (dayEvents.length - maxShow) + ' more</div>';
            }

            html += '</div></div>';
        }

        // Next month leading days
        var totalCells = firstDay + daysInMonth;
        var remaining = (7 - (totalCells % 7)) % 7;
        for (var n = 1; n <= remaining; n++) {
            var nextMonth = month + 1;
            var nextYear = year;
            if (nextMonth > 11) { nextMonth = 0; nextYear = year + 1; }
            var dateStr = toDateStr(nextYear, nextMonth, n);
            html += '<div class="day-cell other-month" data-date="' + dateStr + '">';
            html += '<span class="day-number">' + n + '</span>';
            html += '</div>';
        }

        calendarDays.innerHTML = html;

        // Attach click events to day cells
        calendarDays.querySelectorAll('.day-cell').forEach(function (cell) {
            cell.addEventListener('click', function (e) {
                // If clicking on an event chip, open edit modal
                var chip = e.target.closest('.event-chip');
                if (chip) {
                    openEditModal(chip.dataset.id);
                    return;
                }
                openSidebar(cell.dataset.date);
            });
        });
    }

    // ── Render Year View ──────────────────────────────────────────
    function renderYear() {
        var today = new Date();
        var todayStr = (today.getFullYear() === 2026)
            ? toDateStr(2026, today.getMonth(), today.getDate())
            : '';

        var html = '';

        for (var month = 0; month < 12; month++) {
            html += '<div class="mini-month" data-month="' + month + '">';
            html += '<div class="mini-month-title">' + MONTH_NAMES[month] + '</div>';
            html += '<div class="mini-month-grid">';

            DAY_ABBR.forEach(function (d) {
                html += '<div class="mini-day-header">' + d + '</div>';
            });

            var firstDay = new Date(2026, month, 1).getDay();
            var daysInMonth = new Date(2026, month + 1, 0).getDate();

            // Leading blanks
            for (var b = 0; b < firstDay; b++) {
                html += '<div class="mini-day other-month"></div>';
            }

            for (var d = 1; d <= daysInMonth; d++) {
                var dateStr = toDateStr(2026, month, d);
                var dayEvents = getEventsForDate(dateStr);
                var cls = 'mini-day';
                if (dateStr === todayStr) cls += ' today';
                if (dayEvents.length > 0) cls += ' has-events';
                html += '<div class="' + cls + '">' + d + '</div>';
            }

            html += '</div></div>';
        }

        yearGrid.innerHTML = html;

        // Click mini-month to navigate to that month in month view
        yearGrid.querySelectorAll('.mini-month').forEach(function (el) {
            el.addEventListener('click', function () {
                currentMonth = parseInt(el.dataset.month);
                switchView('month');
            });
        });
    }

    // ── View Switching ────────────────────────────────────────────
    function switchView(view) {
        currentView = view;
        viewBtns.forEach(function (btn) {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        if (view === 'month') {
            monthView.classList.add('active');
            yearView.classList.remove('active');
            renderMonth();
        } else {
            yearView.classList.add('active');
            monthView.classList.remove('active');
            renderYear();
        }

        // Hide nav controls in year view
        document.querySelector('.nav-controls').style.visibility =
            view === 'year' ? 'hidden' : 'visible';
    }

    // ── Sidebar ───────────────────────────────────────────────────
    function openSidebar(dateStr) {
        selectedDate = dateStr;
        sidebarDate.textContent = formatDateDisplay(dateStr);

        var dayEvents = getEventsForDate(dateStr);
        var html = '';

        if (dayEvents.length === 0) {
            html = '<div class="no-events">No events scheduled</div>';
        } else {
            dayEvents.forEach(function (ev) {
                var member = getMemberById(ev.member);
                var timeStr = '';
                if (ev.time) {
                    timeStr = formatTime(ev.time);
                    if (ev.endTime) timeStr += ' - ' + formatTime(ev.endTime);
                } else {
                    timeStr = 'All day';
                }

                html += '<div class="sidebar-event" data-member="' + ev.member + '" data-id="' + ev.id + '">';
                html += '<div class="sidebar-event-title">' + escapeHtml(ev.title) + '</div>';
                html += '<div class="sidebar-event-meta">';
                html += '<span>' + timeStr + '</span>';
                html += '<span>' + (member ? member.name : ev.member) + ' &middot; ' + capitalize(ev.type) + '</span>';
                if (ev.description) {
                    html += '<span style="margin-top:4px;color:#24292e;">' + escapeHtml(ev.description) + '</span>';
                }
                html += '</div></div>';
            });
        }

        sidebarEvents.innerHTML = html;
        sidebar.classList.remove('hidden');

        // Click sidebar event to edit
        sidebarEvents.querySelectorAll('.sidebar-event').forEach(function (el) {
            el.addEventListener('click', function () {
                openEditModal(el.dataset.id);
            });
        });
    }

    function closeSidebarPanel() {
        sidebar.classList.add('hidden');
        selectedDate = null;
    }

    function escapeHtml(str) {
        var div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function capitalize(str) {
        if (str === 'pto') return 'PTO';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    // ── Modal ─────────────────────────────────────────────────────
    function openAddModal(dateStr) {
        editingEventId = null;
        modalTitle.textContent = 'Add Event';
        deleteBtn.classList.add('hidden');
        eventForm.reset();
        document.getElementById('event-date').value = dateStr || '';
        modal.classList.remove('hidden');
    }

    function openEditModal(eventId) {
        var ev = events.find(function (e) { return e.id === eventId; });
        if (!ev) return;

        editingEventId = eventId;
        modalTitle.textContent = 'Edit Event';
        deleteBtn.classList.remove('hidden');

        document.getElementById('event-title').value = ev.title;
        document.getElementById('event-date').value = ev.date;
        document.getElementById('event-end-date').value = ev.endDate || '';
        document.getElementById('event-time').value = ev.time || '';
        document.getElementById('event-end-time').value = ev.endTime || '';
        document.getElementById('event-member').value = ev.member;
        document.getElementById('event-type').value = ev.type;
        document.getElementById('event-description').value = ev.description || '';

        modal.classList.remove('hidden');
    }

    function closeModalPanel() {
        modal.classList.add('hidden');
        editingEventId = null;
    }

    function handleFormSubmit(e) {
        e.preventDefault();

        var eventData = {
            id: editingEventId || generateId(),
            title: document.getElementById('event-title').value.trim(),
            date: document.getElementById('event-date').value,
            endDate: document.getElementById('event-end-date').value || '',
            time: document.getElementById('event-time').value || '',
            endTime: document.getElementById('event-end-time').value || '',
            member: document.getElementById('event-member').value,
            type: document.getElementById('event-type').value,
            description: document.getElementById('event-description').value.trim(),
        };

        if (editingEventId) {
            events = events.map(function (ev) {
                return ev.id === editingEventId ? eventData : ev;
            });
        } else {
            events.push(eventData);
        }

        saveEvents(events);
        closeModalPanel();
        refresh();

        // Re-open sidebar if we had a date selected
        if (selectedDate) {
            openSidebar(selectedDate);
        }
    }

    function handleDelete() {
        if (!editingEventId) return;
        events = events.filter(function (ev) { return ev.id !== editingEventId; });
        saveEvents(events);
        closeModalPanel();
        refresh();
        if (selectedDate) {
            openSidebar(selectedDate);
        }
    }

    // ── Refresh ───────────────────────────────────────────────────
    function refresh() {
        if (currentView === 'month') {
            renderMonth();
        } else {
            renderYear();
        }
    }

    // ── Event Listeners ───────────────────────────────────────────
    prevBtn.addEventListener('click', function () {
        currentMonth = (currentMonth - 1 + 12) % 12;
        renderMonth();
    });

    nextBtn.addEventListener('click', function () {
        currentMonth = (currentMonth + 1) % 12;
        renderMonth();
    });

    todayBtn.addEventListener('click', function () {
        var now = new Date();
        if (now.getFullYear() === 2026) {
            currentMonth = now.getMonth();
        } else {
            currentMonth = 0; // default to January if not 2026
        }
        if (currentView !== 'month') {
            switchView('month');
        } else {
            renderMonth();
        }
    });

    viewBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            switchView(btn.dataset.view);
        });
    });

    memberFilter.addEventListener('change', function () {
        filterMember = this.value;
        refresh();
        if (selectedDate) {
            openSidebar(selectedDate);
        }
    });

    addEventBtn.addEventListener('click', function () {
        var today = new Date();
        var dateStr = today.getFullYear() === 2026
            ? toDateStr(2026, today.getMonth(), today.getDate())
            : toDateStr(2026, 0, 1);
        openAddModal(dateStr);
    });

    sidebarAddEvent.addEventListener('click', function () {
        openAddModal(selectedDate);
    });

    closeSidebar.addEventListener('click', closeSidebarPanel);

    closeModal.addEventListener('click', closeModalPanel);
    cancelModal.addEventListener('click', closeModalPanel);
    document.querySelector('.modal-backdrop').addEventListener('click', closeModalPanel);

    eventForm.addEventListener('submit', handleFormSubmit);
    deleteBtn.addEventListener('click', handleDelete);

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (!modal.classList.contains('hidden')) {
                closeModalPanel();
            } else if (!sidebar.classList.contains('hidden')) {
                closeSidebarPanel();
            }
        }
    });

    // ── Initialize ────────────────────────────────────────────────
    populateMemberSelects();
    renderMonth();
})();
