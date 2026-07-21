// ================================================================
//                    script.js - إدارة النظام
// ================================================================

// ----- تخزين البيانات في localStorage -----
let users = [];
let currentUser = null;

// تحميل البيانات من localStorage
function loadUsers() {
    const stored = localStorage.getItem('attendance_users');
    if (stored) {
        try {
            users = JSON.parse(stored);
        } catch (e) {
            users = [];
        }
    } else {
        // مستخدمين افتراضيين للتجربة
        users = [
            { id: '1', name: 'احمد', role: 'modir', time: new Date().toLocaleTimeString() },
            { id: '2', name: 'حماده', role: 'leader', time: new Date().toLocaleTimeString() },
            { id: '3', name: 'محمد', role: 'member', time: new Date().toLocaleTimeString() },
            { id: '4', name: 'خالد', role: 'member', time: new Date().toLocaleTimeString() }
        ];
        saveUsers();
    }
}

// حفظ البيانات في localStorage
function saveUsers() {
    localStorage.setItem('attendance_users', JSON.stringify(users));
}

// ----- عناصر DOM -----
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const loginSuccess = document.getElementById('loginSuccess');
const attendanceList = document.getElementById('attendanceList');
const userCount = document.getElementById('userCount');

// ----- تحديث قائمة المتواجدين في شاشة التسجيل -----
function updateAttendanceList() {
    const list = document.getElementById('attendanceList');
    const count = document.getElementById('userCount');

    if (users.length === 0) {
        list.innerHTML = '<li style="color:#999; justify-content:center;">لا يوجد أعضاء مسجلين حالياً</li>';
        count.textContent = '0';
        return;
    }

    list.innerHTML = users.map(user => {
        let roleLabel = 'عضو';
        let roleClass = '';
        if (user.role === 'modir') {
            roleLabel = 'مودير';
            roleClass = 'modir';
        } else if (user.role === 'leader') {
            roleLabel = 'قائد الدفعة';
            roleClass = 'leader';
        }
        return `
                <li>
                    <span>${user.name}</span>
                    <div>
                        <span class="time-tag">🕐 ${user.time || 'الآن'}</span>
                        <span class="role-tag ${roleClass}">${roleLabel}</span>
                    </div>
                </li>
            `;
    }).join('');

    count.textContent = users.length;
}

// ----- تحديث قائمة الأعضاء في شاشة المودير -----
function updateModirList() {
    const list = document.getElementById('modirMemberList');
    if (!list) return;

    if (users.length === 0) {
        list.innerHTML = '<li style="color:#999; justify-content:center;">لا يوجد أعضاء مسجلين</li>';
        return;
    }

    list.innerHTML = users.map(user => {
        let roleLabel = 'عضو';
        if (user.role === 'modir') roleLabel = 'مودير';
        else if (user.role === 'leader') roleLabel = '👑 قائد';
        return `
                <li>
                    <span>${user.name} <span style="font-size:11px; color:#999;">(${roleLabel})</span></span>
                    <button class="btn-danger-sm" onclick="deleteUser('${user.id}')">🗑️ حذف</button>
                </li>
            `;
    }).join('');
}

// ----- تحديث قائمة الأعضاء في شاشة القائد -----
function updateLeaderList() {
    const list = document.getElementById('leaderMemberList');
    if (!list) return;

    if (users.length === 0) {
        list.innerHTML = '<li style="color:#999; justify-content:center;">لا يوجد أعضاء مسجلين</li>';
        return;
    }

    list.innerHTML = users.map(user => {
        let roleLabel = 'عضو';
        if (user.role === 'modir') roleLabel = 'مودير';
        else if (user.role === 'leader') roleLabel = '👑 قائد';
        return `
                <li>
                    <span>${user.name} <span style="font-size:11px; color:#999;">(${roleLabel})</span></span>
                    <button class="btn-danger-sm" onclick="deleteUser('${user.id}')">🗑️ حذف</button>
                </li>
            `;
    }).join('');
}

// ----- حذف مستخدم -----
function deleteUser(id) {
    if (confirm('⚠️ هل أنت متأكد من حذف هذا المستخدم؟')) {
        users = users.filter(u => u.id !== id);
        saveUsers();
        updateAllLists();
        updateStatistics();
    }
}

// ----- مسح جميع الأعضاء -----
function clearAllUsers() {
    if (confirm('⚠️ هل أنت متأكد من مسح جميع الأعضاء؟ هذا الإجراء لا يمكن التراجع عنه!')) {
        users = [];
        saveUsers();
        updateAllLists();
        updateStatistics();
        goToScreen('screen-login');
        alert('✅ تم مسح جميع الأعضاء بنجاح');
    }
}

// ----- تحديث كل القوائم -----
function updateAllLists() {
    updateAttendanceList();
    updateModirList();
    updateLeaderList();
}

// ----- تحديث الإحصائيات -----
function updateStatistics() {
    // إحصائيات المودير
    const membersCount = users.filter(u => u.role === 'member').length;
    const modirCountEl = document.getElementById('modirMemberCount');
    if (modirCountEl) modirCountEl.textContent = membersCount;

    // إحصائيات القائد
    const leaderCountEl = document.getElementById('leaderTotalCount');
    if (leaderCountEl) leaderCountEl.textContent = users.length;
}

// ----- التبديل بين الشاشات -----
function goToScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// ----- تسجيل الدخول -----
function handleLogin(e) {
    e.preventDefault();

    const nameInput = document.getElementById('userName');
    const roleSelect = document.getElementById('userRole');
    const name = nameInput.value.trim();
    const role = roleSelect.value;

    // إخفاء الرسائل السابقة
    loginError.classList.remove('show');
    loginSuccess.classList.remove('show');

    // التحقق من صحة الاسم
    if (name.length < 2) {
        loginError.textContent = '⚠️ يرجى إدخال اسمك بشكل صحيح (على الأقل حرفين)';
        loginError.classList.add('show');
        nameInput.style.borderColor = '#f5576c';
        setTimeout(() => {
            loginError.classList.remove('show');
            nameInput.style.borderColor = '#e0e0e0';
        }, 3000);
        return;
    }

    // التحقق من عدم تكرار الاسم
    const existingUser = users.find(u => u.name.toLowerCase() === name.toLowerCase());
    if (existingUser) {
        alert(`⚠️ المستخدم "${name}" مسجل بالفعل! سيتم نقلك إلى لوحة تحكمه.`);
        currentUser = existingUser;
        navigateToRoleScreen(existingUser);
        return;
    }

    // إنشاء مستخدم جديد مع وقت التسجيل
    const newUser = {
        id: Date.now() + Math.random().toString(36).substr(2, 5),
        name: name,
        role: role,
        time: new Date().toLocaleTimeString('ar-EG')
    };

    users.push(newUser);
    currentUser = newUser;
    saveUsers();

    // إظهار رسالة نجاح
    loginSuccess.textContent = `✅ مرحباً ${name}! تم تسجيل حضورك بنجاح`;
    loginSuccess.classList.add('show');
    setTimeout(() => loginSuccess.classList.remove('show'), 2000);

    // تحديث القائمة
    updateAllLists();
    updateStatistics();

    // تنظيف الحقل
    nameInput.value = '';

    // الانتقال إلى الشاشة المناسبة
    navigateToRoleScreen(newUser);
}

// ----- توجيه المستخدم إلى الشاشة المناسبة حسب دوره -----
function navigateToRoleScreen(user) {
    if (user.role === 'modir') {
        document.getElementById('modirName').textContent = user.name;
        updateStatistics();
        goToScreen('screen-modir');
    } else if (user.role === 'leader') {
        document.getElementById('leaderName').textContent = user.name;
        updateStatistics();
        goToScreen('screen-leader');
    } else {
        // عضو عادي
        alert(`👋 مرحباً ${user.name}! تم تسجيل حضورك بنجاح.`);
        goToScreen('screen-login');
        updateAllLists();
    }
}

// ----- تسجيل الخروج -----
function logout() {
    if (currentUser) {
        users = users.filter(u => u.id !== currentUser.id);
        currentUser = null;
        saveUsers();
        updateAllLists();
        updateStatistics();
        goToScreen('screen-login');
        alert('👋 تم تسجيل الخروج بنجاح');
    } else {
        goToScreen('screen-login');
    }
}

// ----- ربط الأحداث -----
loginForm.addEventListener('submit', handleLogin);

// ----- تحميل الصفحة -----
document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    updateAllLists();
    updateStatistics();
    goToScreen('screen-login');
    console.log('🚀 النظام جاهز! عدد المستخدمين:', users.length);
});