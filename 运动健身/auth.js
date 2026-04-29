// ========== 用户认证管理模块 ==========

// 存储key常量
const STORAGE_KEYS = {
    IS_LOGGED_IN: 'mywardrobe_isLoggedIn',
    CURRENT_USER: 'mywardrobe_currentUser',
    LOGIN_EMAIL: 'mywardrobe_login_email'
};

// ========== 核心功能 ==========

/**
 * 获取用户数据库
 */
function getUsersDB() {
    let users = [];
    try {
        const stored = localStorage.getItem('mywardrobe_users');
        if (stored) {
            users = JSON.parse(stored);
        } else {
            // 初始化演示用户
            users = [
                { username: "衣橱体验官", email: "wardrobe@free.com", phone: "", password: "free123" },
                { username: "时尚达人", email: "style@mywardrobe.com", phone: "", password: "style123" }
            ];
            localStorage.setItem('mywardrobe_users', JSON.stringify(users));
        }
    } catch (e) {
        console.warn(e);
    }
    return users;
}

/**
 * 保存用户数据库
 */
function saveUsersDB(users) {
    localStorage.setItem('mywardrobe_users', JSON.stringify(users));
}

/**
 * 通过账号查找用户
 */
function findUserByAccount(account) {
    if (!account) return null;
    const lowerAccount = account.trim().toLowerCase();
    const users = getUsersDB();
    return users.find(u => u.email.toLowerCase() === lowerAccount || (u.phone && u.phone === lowerAccount));
}

/**
 * 登录
 */
function login(account, password, remember = false) {
    const user = findUserByAccount(account);
    if (!user) {
        return { success: false, message: "账号不存在，请先注册" };
    }
    if (user.password !== password) {
        return { success: false, message: "密码错误，请重新输入" };
    }
    
    // 保存登录状态
    const loginData = {
        userId: user.email || user.phone,
        username: user.username,
        email: user.email,
        phone: user.phone,
        loginTime: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(loginData));
    
    if (remember) {
        localStorage.setItem(STORAGE_KEYS.LOGIN_EMAIL, account);
    } else {
        localStorage.removeItem(STORAGE_KEYS.LOGIN_EMAIL);
    }
    
    return { success: true, message: "登录成功", user: loginData };
}

/**
 * 注册
 */
function register(username, account, password, confirmPassword) {
    // 验证
    if (!username || username.trim() === '') {
        return { success: false, message: "请填写用户名" };
    }
    if (!account || account.trim() === '') {
        return { success: false, message: "请填写邮箱或手机号" };
    }
    if (!password || password.length < 4) {
        return { success: false, message: "密码至少4位" };
    }
    if (password !== confirmPassword) {
        return { success: false, message: "两次密码不一致" };
    }
    
    // 检查邮箱/手机号格式
    const isEmail = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(account);
    const isPhone = /^1[3-9]\d{9}$/.test(account);
    if (!isEmail && !isPhone) {
        return { success: false, message: "请输入有效的邮箱或11位手机号" };
    }
    
    // 检查是否已存在
    if (findUserByAccount(account)) {
        return { success: false, message: "该邮箱/手机号已被注册，请直接登录" };
    }
    
    // 创建新用户
    const newUser = {
        username: username.trim(),
        email: isEmail ? account : '',
        phone: !isEmail ? account : '',
        password: password,
        registerTime: new Date().toISOString()
    };
    
    const users = getUsersDB();
    users.push(newUser);
    saveUsersDB(users);
    
    return { success: true, message: "注册成功" };
}

/**
 * 社交登录（微信/QQ）
 */
function socialLogin(platform) {
    const socialAccount = `${platform}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    let user = findUserByAccount(socialAccount);
    
    if (!user) {
        user = {
            username: `${platform === 'wechat' ? '微信用户' : 'QQ用户'}_${Math.floor(Math.random() * 1000)}`,
            email: platform === 'wechat' ? `${socialAccount}@wx.auth` : '',
            phone: platform === 'qq' ? socialAccount : '',
            password: 'social_auth_dummy',
            isSocial: true
        };
        const users = getUsersDB();
        users.push(user);
        saveUsersDB(users);
    }
    
    // 保存登录状态
    const loginData = {
        userId: user.email || user.phone,
        username: user.username,
        email: user.email,
        phone: user.phone,
        loginTime: new Date().toISOString(),
        isSocial: true
    };
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(loginData));
    
    return { success: true, message: `${platform === 'wechat' ? '微信' : 'QQ'}登录成功`, user: loginData };
}

/**
 * 检查是否已登录
 */
function isLoggedIn() {
    return localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN) === 'true';
}

/**
 * 获取当前登录用户
 */
function getCurrentUser() {
    if (!isLoggedIn()) return null;
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
    } catch (e) {
        return null;
    }
}

/**
 * 退出登录
 */
function logout() {
    localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    // 注意：不删除记住的邮箱，保留在登录页使用
}

/**
 * 获取记住的邮箱
 */
function getSavedEmail() {
    return localStorage.getItem(STORAGE_KEYS.LOGIN_EMAIL) || '';
}

/**
 * 页面保护：未登录则跳转
 */
function protectPage(redirectUrl = 'login.html') {
    if (!isLoggedIn()) {
        window.location.href = redirectUrl;
        return false;
    }
    return true;
}

/**
 * 已登录时跳转（用于登录页）
 */
function redirectIfLoggedIn(targetUrl = 'index.html') {
    if (isLoggedIn()) {
        window.location.href = targetUrl;
        return true;
    }
    return false;
}