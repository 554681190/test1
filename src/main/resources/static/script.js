// ==================== 全局变量 ====================
let currentUser = null;

// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    initTabs();
    initEventListeners();
});

// ==================== 登录相关功能 ====================

// 检查登录状态
function checkLoginStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainPage();
    } else {
        showLoginPage();
    }
}

// 显示登录页面
function showLoginPage() {
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('mainPage').classList.remove('active');
}

// 显示主页面
function showMainPage() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('mainPage').classList.add('active');
    document.getElementById('currentUserName').textContent = currentUser.username;
    loadUserList();
}

// 登录表单提交
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch('/myapp/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
        });
        
        if (response.ok) {
            const data = await response.text();
            if (data.includes('Login successful')) {
                currentUser = { username: username };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                showMessage('loginMessage', '登录成功！', 'success');
                setTimeout(() => {
                    showMainPage();
                }, 1000);
            } else {
                showMessage('loginMessage', '登录失败：用户名或密码错误', 'error');
            }
        } else {
            showMessage('loginMessage', '登录失败：用户名或密码错误', 'error');
        }
    } catch (error) {
        console.error('登录错误:', error);
        showMessage('loginMessage', '网络错误，请稍后重试', 'error');
    }
});

// 退出登录
document.getElementById('logoutBtn').addEventListener('click', async function() {
    try {
        await fetch('/myapp/api/logout', {
            method: 'POST'
        });
        
        currentUser = null;
        localStorage.removeItem('currentUser');
        showMessage('loginMessage', '已成功退出登录', 'success');
        showLoginPage();
        
        // 清空登录表单
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
    } catch (error) {
        console.error('退出错误:', error);
        // 即使退出请求失败，也清除本地状态
        currentUser = null;
        localStorage.removeItem('currentUser');
        showLoginPage();
    }
});

// ==================== 标签页切换 ====================

function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.dataset.tab;
            
            // 移除所有活动状态
            tabBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // 添加当前活动状态
            this.classList.add('active');
            document.getElementById(tabName).classList.add('active');
        });
    });
}

// ==================== 事件监听器初始化 ====================

function initEventListeners() {
    // 刷新按钮
    document.getElementById('refreshBtn').addEventListener('click', loadUserList);
    
    // 添加用户表单
    document.getElementById('addUserForm').addEventListener('submit', handleAddUser);
    
    // 搜索按钮
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    
    // 高级查询按钮
    document.getElementById('advancedSearchBtn').addEventListener('click', handleAdvancedSearch);
    
    // 编辑模态框关闭
    document.querySelector('.close').addEventListener('click', closeEditModal);
    
    // 编辑表单提交
    document.getElementById('editUserForm').addEventListener('submit', handleEditUser);
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('editModal');
        if (e.target === modal) {
            closeEditModal();
        }
    });
}

// ==================== 用户列表功能 ====================

// 加载用户列表
async function loadUserList() {
    try {
        const response = await fetch('/myapp/api/users');
        if (response.ok) {
            const users = await response.json();
            renderUserTable(users);
        } else {
            showMessage('loginMessage', '加载用户列表失败', 'error');
        }
    } catch (error) {
        console.error('加载用户列表错误:', error);
        showMessage('loginMessage', '网络错误', 'error');
    }
}

// 渲染用户表格
function renderUserTable(users) {
    const tbody = document.getElementById('userTableBody');
    const emptyState = document.getElementById('emptyState');
    const tableContainer = document.getElementById('userTableContainer');
    
    if (!users || users.length === 0) {
        tableContainer.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    tableContainer.style.display = 'block';
    emptyState.style.display = 'none';
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${escapeHtml(user.username)}</td>
            <td>${formatDate(user.createdAt)}</td>
            <td>${formatDate(user.updatedAt)}</td>
            <td class="actions">
                <button class="btn-small btn-edit" onclick="openEditModal(${user.id}, '${escapeHtml(user.username)}')">编辑</button>
                <button class="btn-small btn-delete" onclick="deleteUser(${user.id})">删除</button>
            </td>
        </tr>
    `).join('');
}

// ==================== 添加用户功能 ====================

async function handleAddUser(e) {
    e.preventDefault();
    
    const username = document.getElementById('newUsername').value;
    const password = document.getElementById('newPassword').value;
    
    try {
        const response = await fetch('/myapp/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                passwordHash: password
            })
        });
        
        if (response.ok) {
            showMessage('addUserMessage', '用户创建成功！', 'success');
            document.getElementById('addUserForm').reset();
            
            // 切换到用户列表标签页
            setTimeout(() => {
                document.querySelector('[data-tab="userList"]').click();
                loadUserList();
            }, 1500);
        } else {
            showMessage('addUserMessage', '创建用户失败', 'error');
        }
    } catch (error) {
        console.error('创建用户错误:', error);
        showMessage('addUserMessage', '网络错误', 'error');
    }
}

// ==================== 搜索功能 ====================

async function handleSearch() {
    const keyword = document.getElementById('searchKeyword').value.trim();
    
    if (!keyword) {
        showMessage('loginMessage', '请输入搜索关键字', 'error');
        return;
    }
    
    try {
        const response = await fetch(`/myapp/api/users/search?keyword=${encodeURIComponent(keyword)}`);
        if (response.ok) {
            const users = await response.json();
            renderSearchResults(users, 'searchResults');
        } else {
            showMessage('loginMessage', '搜索失败', 'error');
        }
    } catch (error) {
        console.error('搜索错误:', error);
        showMessage('loginMessage', '网络错误', 'error');
    }
}

// ==================== 高级查询功能 ====================

async function handleAdvancedSearch() {
    const dateStart = document.getElementById('dateStart').value;
    const dateEnd = document.getElementById('dateEnd').value;
    
    if (!dateStart || !dateEnd) {
        showMessage('loginMessage', '请选择开始和结束日期', 'error');
        return;
    }
    
    try {
        const startDate = new Date(dateStart).getTime();
        const endDate = new Date(dateEnd).getTime();
        
        const response = await fetch(`/myapp/api/users/date-range?startDate=${startDate}&endDate=${endDate}`);
        if (response.ok) {
            const users = await response.json();
            renderSearchResults(users, 'advancedResults');
        } else {
            showMessage('loginMessage', '查询失败', 'error');
        }
    } catch (error) {
        console.error('高级查询错误:', error);
        showMessage('loginMessage', '网络错误', 'error');
    }
}

// 渲染搜索结果
function renderSearchResults(users, containerId) {
    const container = document.getElementById(containerId);
    
    if (!users || users.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>未找到匹配的用户</p></div>';
        return;
    }
    
    container.innerHTML = `
        <div class="result-count">找到 ${users.length} 个用户</div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>用户名</th>
                    <th>创建时间</th>
                    <th>更新时间</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td>${user.id}</td>
                        <td>${escapeHtml(user.username)}</td>
                        <td>${formatDate(user.createdAt)}</td>
                        <td>${formatDate(user.updatedAt)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ==================== 编辑用户功能 ====================

// 打开编辑模态框
function openEditModal(userId, username) {
    document.getElementById('editUserId').value = userId;
    document.getElementById('editUsername').value = username;
    document.getElementById('editPassword').value = '';
    document.getElementById('editModal').style.display = 'block';
}

// 关闭编辑模态框
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.getElementById('editMessage').style.display = 'none';
}

// 处理编辑用户
async function handleEditUser(e) {
    e.preventDefault();
    
    const userId = document.getElementById('editUserId').value;
    const username = document.getElementById('editUsername').value;
    const password = document.getElementById('editPassword').value;
    
    const userData = {
        username: username
    };
    
    if (password) {
        userData.passwordHash = password;
    }
    
    try {
        const response = await fetch(`/myapp/api/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        if (response.ok) {
            showMessage('editMessage', '用户更新成功！', 'success');
            setTimeout(() => {
                closeEditModal();
                loadUserList();
            }, 1500);
        } else {
            showMessage('editMessage', '更新用户失败', 'error');
        }
    } catch (error) {
        console.error('更新用户错误:', error);
        showMessage('editMessage', '网络错误', 'error');
    }
}

// ==================== 删除用户功能 ====================

async function deleteUser(userId) {
    if (!confirm('确定要删除这个用户吗？此操作不可恢复。')) {
        return;
    }
    
    try {
        const response = await fetch(`/myapp/api/users/${userId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showMessage('loginMessage', '用户删除成功', 'success');
            loadUserList();
        } else {
            showMessage('loginMessage', '删除用户失败', 'error');
        }
    } catch (error) {
        console.error('删除用户错误:', error);
        showMessage('loginMessage', '网络错误', 'error');
    }
}

// ==================== 工具函数 ====================

// 显示消息
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = 'message ' + type;
    element.style.display = 'block';
    
    if (type === 'success') {
        setTimeout(() => {
            element.style.display = 'none';
        }, 3000);
    }
}

// 格式化日期
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// HTML转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
