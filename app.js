// ==========================================
// QUẢN LÝ SẢN PHẨM - API Integration
// ==========================================

// API URL
const API_URL = 'https://api.escuelajs.co/api/v1/products';

// State variables
let allProducts = [];          // Tất cả sản phẩm từ API
let filteredProducts = [];     // Sản phẩm sau khi lọc/tìm kiếm
let currentPage = 1;           // Trang hiện tại
let itemsPerPage = 10;         // Số items mỗi trang
let currentSort = null;        // Kiểu sắp xếp hiện tại

// DOM Elements
const searchInput = document.getElementById('searchInput');
const itemsPerPageSelect = document.getElementById('itemsPerPage');
const productsTableBody = document.getElementById('productsTableBody');
const paginationContainer = document.getElementById('pagination');
const infoContainer = document.getElementById('info');
const loadingElement = document.getElementById('loading');

// Sort buttons
const sortPriceAscBtn = document.getElementById('sortPriceAsc');
const sortPriceDescBtn = document.getElementById('sortPriceDesc');
const sortNameAscBtn = document.getElementById('sortNameAsc');
const sortNameDescBtn = document.getElementById('sortNameDesc');

// ==========================================
// API FUNCTIONS
// ==========================================

/**
 * Lấy tất cả sản phẩm từ API
 */
async function getAllProducts() {
    try {
        showLoading(true);
        
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        allProducts = data;
        filteredProducts = [...allProducts];
        
        showLoading(false);
        renderTable();
        renderPagination();
        updateInfo();
        
        console.log(`✅ Đã tải ${allProducts.length} sản phẩm từ API`);
        
    } catch (error) {
        console.error('❌ Lỗi khi tải dữ liệu:', error);
        showLoading(false);
        showError('Không thể tải dữ liệu. Vui lòng thử lại sau.');
    }
}

// ==========================================
// RENDER FUNCTIONS
// ==========================================

/**
 * Hiển thị bảng sản phẩm
 */
function renderTable() {
    // Tính toán index bắt đầu và kết thúc cho trang hiện tại
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToDisplay = filteredProducts.slice(startIndex, endIndex);
    
    // Xóa nội dung cũ
    productsTableBody.innerHTML = '';
    
    // Kiểm tra nếu không có sản phẩm
    if (productsToDisplay.length === 0) {
        productsTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="no-data">
                    <h3>😕 Không tìm thấy sản phẩm</h3>
                    <p>Thử tìm kiếm với từ khóa khác</p>
                </td>
            </tr>
        `;
        return;
    }
    
    // Render từng sản phẩm
    productsToDisplay.forEach(product => {
        const row = document.createElement('tr');
        
        // Lấy hình ảnh đầu tiên hoặc placeholder
        const imageUrl = getProductImage(product);
        
        row.innerHTML = `
            <td><strong>#${product.id}</strong></td>
            <td>
                <img src="${imageUrl}" 
                     alt="${product.title}" 
                     class="product-image"
                     onerror="this.src='https://via.placeholder.com/100x100?text=No+Image'" />
            </td>
            <td class="product-title">${product.title}</td>
            <td><span class="product-price">$${product.price}</span></td>
            <td><span class="product-category">${product.category?.name || 'N/A'}</span></td>
            <td class="product-description">${product.description || 'Không có mô tả'}</td>
        `;
        
        productsTableBody.appendChild(row);
    });
}

/**
 * Lấy URL hình ảnh sản phẩm
 */
function getProductImage(product) {
    if (product.images && product.images.length > 0) {
        // Làm sạch URL (loại bỏ ký tự thừa nếu có)
        let imageUrl = product.images[0];
        imageUrl = imageUrl.replace(/[\[\]"]/g, '');
        return imageUrl;
    }
    return 'https://via.placeholder.com/100x100?text=No+Image';
}

/**
 * Hiển thị phân trang
 */
function renderPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    paginationContainer.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Nút Previous
    const prevBtn = document.createElement('button');
    prevBtn.innerHTML = '← Trước';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTable();
            renderPagination();
            updateInfo();
        }
    });
    paginationContainer.appendChild(prevBtn);
    
    // Các nút số trang
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    // Nút trang đầu
    if (startPage > 1) {
        const firstBtn = document.createElement('button');
        firstBtn.textContent = '1';
        firstBtn.addEventListener('click', () => goToPage(1));
        paginationContainer.appendChild(firstBtn);
        
        if (startPage > 2) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '10px';
            paginationContainer.appendChild(dots);
        }
    }
    
    // Các nút trang
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.classList.toggle('active', i === currentPage);
        pageBtn.addEventListener('click', () => goToPage(i));
        paginationContainer.appendChild(pageBtn);
    }
    
    // Nút trang cuối
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '10px';
            paginationContainer.appendChild(dots);
        }
        
        const lastBtn = document.createElement('button');
        lastBtn.textContent = totalPages;
        lastBtn.addEventListener('click', () => goToPage(totalPages));
        paginationContainer.appendChild(lastBtn);
    }
    
    // Nút Next
    const nextBtn = document.createElement('button');
    nextBtn.innerHTML = 'Sau →';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            renderTable();
            renderPagination();
            updateInfo();
        }
    });
    paginationContainer.appendChild(nextBtn);
}

/**
 * Chuyển đến trang cụ thể
 */
function goToPage(page) {
    currentPage = page;
    renderTable();
    renderPagination();
    updateInfo();
    
    // Scroll lên đầu bảng
    document.querySelector('.table-container').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Cập nhật thông tin hiển thị
 */
function updateInfo() {
    const totalProducts = filteredProducts.length;
    const startIndex = (currentPage - 1) * itemsPerPage + 1;
    const endIndex = Math.min(currentPage * itemsPerPage, totalProducts);
    
    if (totalProducts === 0) {
        infoContainer.textContent = 'Không có sản phẩm nào';
    } else {
        infoContainer.textContent = `Hiển thị ${startIndex} - ${endIndex} trong tổng số ${totalProducts} sản phẩm`;
    }
}

// ==========================================
// SEARCH FUNCTION
// ==========================================

/**
 * Tìm kiếm sản phẩm theo title
 */
function searchProducts(keyword) {
    const searchTerm = keyword.toLowerCase().trim();
    
    if (searchTerm === '') {
        filteredProducts = [...allProducts];
    } else {
        filteredProducts = allProducts.filter(product => 
            product.title.toLowerCase().includes(searchTerm)
        );
    }
    
    // Áp dụng lại sort nếu có
    if (currentSort) {
        applySorting(currentSort);
    }
    
    // Reset về trang 1
    currentPage = 1;
    
    renderTable();
    renderPagination();
    updateInfo();
}

// ==========================================
// SORT FUNCTIONS
// ==========================================

/**
 * Sắp xếp sản phẩm
 */
function sortProducts(sortType) {
    currentSort = sortType;
    
    // Cập nhật UI cho nút active
    updateSortButtonsUI(sortType);
    
    applySorting(sortType);
    
    // Reset về trang 1
    currentPage = 1;
    
    renderTable();
    renderPagination();
    updateInfo();
}

/**
 * Áp dụng sắp xếp
 */
function applySorting(sortType) {
    switch (sortType) {
        case 'price-asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name-asc':
            filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
            break;
    }
}

/**
 * Cập nhật UI các nút sắp xếp
 */
function updateSortButtonsUI(activeSort) {
    const allSortBtns = [sortPriceAscBtn, sortPriceDescBtn, sortNameAscBtn, sortNameDescBtn];
    allSortBtns.forEach(btn => btn.classList.remove('active'));
    
    switch (activeSort) {
        case 'price-asc':
            sortPriceAscBtn.classList.add('active');
            break;
        case 'price-desc':
            sortPriceDescBtn.classList.add('active');
            break;
        case 'name-asc':
            sortNameAscBtn.classList.add('active');
            break;
        case 'name-desc':
            sortNameDescBtn.classList.add('active');
            break;
    }
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Hiển thị/ẩn loading
 */
function showLoading(show) {
    if (show) {
        loadingElement.classList.remove('hidden');
    } else {
        loadingElement.classList.add('hidden');
    }
}

/**
 * Hiển thị lỗi
 */
function showError(message) {
    productsTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="no-data">
                <h3>❌ Lỗi</h3>
                <p>${message}</p>
            </td>
        </tr>
    `;
}

// ==========================================
// EVENT LISTENERS
// ==========================================

// Tìm kiếm - onChange
searchInput.addEventListener('input', (e) => {
    searchProducts(e.target.value);
});

// Thay đổi số items mỗi trang
itemsPerPageSelect.addEventListener('change', (e) => {
    itemsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderTable();
    renderPagination();
    updateInfo();
});

// Sắp xếp theo giá tăng
sortPriceAscBtn.addEventListener('click', () => {
    sortProducts('price-asc');
});

// Sắp xếp theo giá giảm
sortPriceDescBtn.addEventListener('click', () => {
    sortProducts('price-desc');
});

// Sắp xếp theo tên A-Z
sortNameAscBtn.addEventListener('click', () => {
    sortProducts('name-asc');
});

// Sắp xếp theo tên Z-A
sortNameDescBtn.addEventListener('click', () => {
    sortProducts('name-desc');
});

// ==========================================
// INITIALIZATION
// ==========================================

// Khởi chạy khi trang load xong
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Khởi tạo ứng dụng Quản Lý Sản Phẩm...');
    getAllProducts();
});
