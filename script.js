// Mock file system data
let fileSystem = {
    name: "My Drive",
    type: "folder",
    children: [
        {
            id: 1,
            name: "Documents",
            type: "folder",
            size: "--",
            modified: "Dec 20, 2025",
            children: [
                { id: 11, name: "Resume.pdf", type: "file", size: "2.3 MB", modified: "Dec 19, 2025" },
                { id: 12, name: "Project Proposal.docx", type: "file", size: "1.8 MB", modified: "Dec 18, 2025" }
            ]
        },
        {
            id: 2,
            name: "Photos",
            type: "folder",
            size: "--",
            modified: "Dec 21, 2025",
            children: [
                { id: 21, name: "Vacation.jpg", type: "file", size: "4.2 MB", modified: "Dec 20, 2025" },
                { id: 22, name: "Family.png", type: "file", size: "1.9 MB", modified: "Dec 19, 2025" }
            ]
        },
        { id: 3, name: "budget.xlsx", type: "file", size: "450 KB", modified: "Dec 22, 2025" },
        { id: 4, name: "notes.txt", type: "file", size: "2.1 KB", modified: "Dec 21, 2025" }
    ]
};

// State
let currentPath = [fileSystem];
let selectedItems = [];
let editingItem = null;
let viewMode = 'grid';

// DOM Elements
const foldersList = document.getElementById('foldersList');
const filesGrid = document.getElementById('filesGrid');
const breadcrumbs = document.getElementById('breadcrumbs');
const itemCount = document.getElementById('itemCount');
const currentPathEl = document.getElementById('currentPath');
const deleteBtn = document.getElementById('deleteBtn');
const renameModal = document.getElementById('renameModal');
const renameInput = document.getElementById('renameInput');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderFoldersList();
    renderCurrentFolder();
    setupEventListeners();
    updateUI();
});

function renderFoldersList() {
    foldersList.innerHTML = currentPath
        .filter((_, index) => index < currentPath.length - 1)
        .map(folder => `
            <div class="folder-item" onclick="navigateToFolder(${folder.id})">
                <div class="folder-icon">📁</div>
                <span>${folder.name}</span>
            </div>
        `).join('');
}

function renderCurrentFolder() {
    const currentFolder = currentPath[currentPath.length - 1];
    const items = currentFolder.children || [];
    
    filesGrid.innerHTML = items.map(item => `
        <div class="file-item ${selectedItems.includes(item.id) ? 'selected' : ''}" 
             data-id="${item.id}" data-type="${item.type}" onclick="toggleSelect(${item.id}, event)">
            <div class="file-icon">${item.type === 'folder' ? '📁' : '📄'}</div>
            <div class="file-details">
                <div class="file-name">${item.name}</div>
                <div class="file-size">${item.size}</div>
                <div>Modified: ${item.modified}</div>
            </div>
            <i class="fas fa-ellipsis-v context-menu-trigger" onclick="showContextMenu(event, ${item.id})"></i>
        </div>
    `).join('');
    
    updateBreadcrumbs();
    updateItemCount(items.length);
}

function toggleSelect(itemId, event) {
    event.stopPropagation();
    const index = selectedItems.indexOf(itemId);
    if (index > -1) {
        selectedItems.splice(index, 1);
    } else {
        selectedItems.push(itemId);
    }
    renderCurrentFolder();
    updateUI();
}

function selectAllItems() {
    const currentFolder = currentPath[currentPath.length - 1];
    selectedItems = (currentFolder.children || []).map(item => item.id);
    renderCurrentFolder();
    updateUI();
}

function updateUI() {
    deleteBtn.disabled = selectedItems.length === 0;
}

function navigateToFolder(folderId) {
    const folder = findItemById(folderId);
    if (folder && folder.type === 'folder') {
        currentPath.push(folder);
        renderCurrentFolder();
        renderFoldersList();
    }
}

function goBack() {
    if (currentPath.length > 1) {
        currentPath.pop();
        renderCurrentFolder();
        renderFoldersList();
    }
}

function updateBreadcrumbs() {
    breadcrumbs.innerHTML = currentPath.map((folder, index) => `
        <div class="breadcrumb" onclick="navigateTo(${index})">
            ${folder.name}
            ${index < currentPath.length - 1 ? '<i class="fas fa-chevron-right"></i>' : ''}
        </div>
    `).join('');
}

function navigateTo(index) {
    currentPath = currentPath.slice(0, index + 1);
    renderCurrentFolder();
    renderFoldersList();
}

function updateItemCount(count) {
    itemCount.textContent = `${count} items`;
    currentPathEl.textContent = currentPath[currentPath.length - 1]?.name || 'My Drive';
}

function createNewFolder() {
    const name = prompt('Enter folder name:');
    if (name) {
        const currentFolder = currentPath[currentPath.length - 1];
        const newFolder = {
            id: Date.now(),
            name,
            type: 'folder',
            size: '--',
            modified: new Date().toLocaleDateString(),
            children: []
        };
        currentFolder.children = currentFolder.children || [];
        currentFolder.children.unshift(newFolder);
        renderCurrentFolder();
    }
}

function createNewFile() {
    const name = prompt('Enter file name:');
    if (name) {
        const currentFolder = currentPath[currentPath.length - 1];
        const newFile = {
            id: Date.now(),
            name,
            type: 'file',
            size: Math.floor(Math.random() * 5000) + 1 + ' KB',
            modified: new Date().toLocaleDateString()
        };
        currentFolder.children = currentFolder.children || [];
        currentFolder.children.unshift(newFile);
        renderCurrentFolder();
    }
}

function deleteSelected() {
    if (confirm(`Delete ${selectedItems.length} item(s)?`)) {
        selectedItems.forEach(itemId => {
            deleteItem(itemId);
        });
        selectedItems = [];
        renderCurrentFolder();
        updateUI();
    }
}

function deleteItem(itemId) {
    const currentFolder = currentPath[currentPath.length - 1];
    const index = currentFolder.children.findIndex(item => item.id === itemId);
    if (index > -1) {
        currentFolder.children.splice(index, 1);
    }
}

let contextMenuTimeout;
function showContextMenu(event, itemId) {
    event.stopPropagation();
    clearTimeout(contextMenuTimeout);
    
    // Remove existing context menu
    document.querySelectorAll('.context-menu').forEach(menu => menu.remove());
    
    const menu = document.createElement('div');
    menu.className = 'context-menu';
    menu.style.left = event.pageX + 'px';
    menu.style.top = event.pageY + 'px';
    menu.innerHTML = `
        <div class="context-menu-item" onclick="renameItem(${itemId})">
            <i class="fas fa-edit"></i> Rename
        </div>
        <div class="context-menu-item" onclick="deleteItemSingle(${itemId})">
            <i class="fas fa-trash"></i> Delete
        </div>
    `;
    
    document.body.appendChild(menu);
    menu.style.display = 'block';
    
    contextMenuTimeout = setTimeout(() => {
        menu.remove();
    }, 5000);
    
    document.addEventListener('click', function hideMenu() {
        menu.remove();
        document.removeEventListener('click', hideMenu);
    });
}

function renameItem(itemId) {
    editingItem = findItemById(itemId);
    if (editingItem) {
        renameInput.value = editingItem.name;
        renameModal.classList.add('active');
        renameInput.focus();
    }
}

function saveRename() {
    if (editingItem && renameInput.value.trim()) {
        editingItem.name = renameInput.value.trim();
        editingItem.modified = new Date().toLocaleDateString();
        renderCurrentFolder();
    }
    closeRenameModal();
}

function closeRenameModal() {
    renameModal.classList.remove('active');
    editingItem = null;
}

function deleteItemSingle(itemId) {
    if (confirm('Delete this item?')) {
        deleteItem(itemId);
        renderCurrentFolder();
    }
}

function findItemById(id) {
    for (let folder of currentPath) {
        const item = findItemRecursively(folder, id);
        if (item) return item;
    }
    return null;
}

function findItemRecursively(folder, id) {
    if (folder.id === id) return folder;
    if (folder.children) {
        for (let child of folder.children) {
            const found = findItemRecursively(child, id);
            if (found) return found;
        }
    }
    return null;
}

function setupEventListeners() {
    // View toggle
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            viewMode = btn.dataset.view;
            filesGrid.classList.toggle('list', viewMode === 'list');
        });
    });
    
    // Global click to close context menu
    document.addEventListener('click', () => {
        document.querySelectorAll('.context-menu').forEach(menu => menu.remove());
    });
}
