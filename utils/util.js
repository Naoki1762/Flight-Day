// 工具函数

/**
 * 格式化日期为 YYYY-MM-DD 格式
 * @param {Date} date 日期对象
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 解析日期字符串为 Date 对象
 * @param {string} dateStr 日期字符串 (YYYY-MM-DD)
 * @returns {Date} 日期对象
 */
function parseDate(dateStr) {
    const parts = dateStr.split('-');
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
}

/**
 * 获取两个日期之间的天数差
 * @param {Date} date1 日期1
 * @param {Date} date2 日期2
 * @returns {number} 天数差
 */
function daysBetween(date1, date2) {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

module.exports = {
    formatDate,
    parseDate,
    daysBetween
};
