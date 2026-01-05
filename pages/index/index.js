// pages/index/index.js
const app = getApp();

Page({
    data: {},

    onLoad() { },

    // 导航到日历页面
    navigateToCalendar(e) {
        const squadron = e.currentTarget.dataset.squadron;
        wx.navigateTo({
            url: `/pages/calendar/calendar?squadron=${encodeURIComponent(squadron)}`
        });
    },

    // 导航到双发任务书页面
    navigateToTaskbook() {
        wx.navigateTo({
            url: '/pages/taskbook/taskbook'
        });
    },

    // 导航到DA40NG页面
    navigateToDA40NG() {
        wx.navigateTo({
            url: '/pages/da40ng/da40ng'
        });
    },

    // 小程序转发分享
    onShareAppMessage() {
        return {
            title: '飞行日历',
            path: '/pages/index/index'
        };
    },

    // 分享到朋友圈
    onShareTimeline() {
        return {
            title: '飞行日历',
            query: ''
        };
    }
});
