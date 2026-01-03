// pages/calendar/calendar.js
const app = getApp();

Page({
    data: {
        weekDays: ['日', '一', '二', '三', '四', '五', '六'],
        currentYear: 2026,
        currentMonth: 1,
        currentSquadron: '一中队',
        squadrons: ['一中队', '二中队', '三中队'],
        calendarDays: [],
        selectedDate: '',
        selectedDateDisplay: '',
        selectedStatus: '',
        selectedNote: '',
        showSquadronModal: false
    },

    onLoad(options) {
        // 获取传入的中队参数
        if (options.squadron) {
            this.setData({
                currentSquadron: decodeURIComponent(options.squadron)
            });
        }

        // 设置当前日期
        const today = new Date();
        this.setData({
            currentYear: today.getFullYear(),
            currentMonth: today.getMonth() + 1,
            selectedDate: this.formatDate(today),
            selectedDateDisplay: this.formatDate(today)
        });

        this.generateCalendar();
        this.loadSelectedDayData();
    },

    // 格式化日期为 YYYY-MM-DD
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    // 生成日历数据
    generateCalendar() {
        const { currentYear, currentMonth, currentSquadron, selectedDate } = this.data;
        const today = new Date();
        const todayStr = this.formatDate(today);

        // 获取当月第一天
        const firstDay = new Date(currentYear, currentMonth - 1, 1);
        const firstDayOfWeek = firstDay.getDay(); // 0-6 (周日-周六)

        // 获取当月天数
        const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

        // 获取上个月天数
        const prevMonthDate = new Date(currentYear, currentMonth - 1, 0);
        const daysInPrevMonth = prevMonthDate.getDate();
        const prevMonthYear = prevMonthDate.getFullYear();
        const prevMonth = prevMonthDate.getMonth() + 1;

        // 获取下个月年份和月份
        const nextMonthDate = new Date(currentYear, currentMonth, 1);
        const nextMonthYear = nextMonthDate.getFullYear();
        const nextMonth = nextMonthDate.getMonth() + 1;

        const calendarDays = [];

        // 1. 填充上个月的日期 (灰色)
        for (let i = 0; i < firstDayOfWeek; i++) {
            const day = daysInPrevMonth - firstDayOfWeek + 1 + i;
            const dateStr = `${prevMonthYear}-${String(prevMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            // 也可以获取状态，但通常上个月日期显示较淡，可能不需要状态或者需要状态但样式不同
            // 这里为了简单，暂不获取上个月日期的状态，或者获取但不强调
            const dayData = app.getDayStatus(currentSquadron, dateStr);
            const status = dayData.status;
            let statusClass = '';
            if (status === '上' || status === '下') statusClass = 'status-flight';
            else if (status === '休') statusClass = 'status-rest';
            else if (status === '考') statusClass = 'status-exam';

            calendarDays.push({
                day: day,
                dateStr: dateStr,
                status: status, // 是否显示状态取决于设计，用户只说了显示日期，没说状态
                statusClass: statusClass,
                isToday: dateStr === todayStr,
                isSelected: dateStr === selectedDate,
                isCurrentMonth: false, // 标记非当月
                isPrevMonth: true
            });
        }

        // 2. 填充当月日期
        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const dayData = app.getDayStatus(currentSquadron, dateStr);
            const status = dayData.status;

            let statusClass = '';
            if (status === '上' || status === '下') statusClass = 'status-flight';
            else if (status === '休') statusClass = 'status-rest';
            else if (status === '考') statusClass = 'status-exam';

            calendarDays.push({
                day: i,
                dateStr: dateStr,
                status: status,
                statusClass: statusClass,
                isToday: dateStr === todayStr,
                isSelected: dateStr === selectedDate,
                isCurrentMonth: true
            });
        }

        // 3. 填充下个月的日期 (仅补齐当周)
        // 计算需要补多少天才能填满最后一行
        const remainingSlots = (7 - (calendarDays.length % 7)) % 7;

        for (let i = 1; i <= remainingSlots; i++) {
            const dateStr = `${nextMonthYear}-${String(nextMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const dayData = app.getDayStatus(currentSquadron, dateStr);
            const status = dayData.status;

            let statusClass = '';
            if (status === '上' || status === '下') statusClass = 'status-flight';
            else if (status === '休') statusClass = 'status-rest';
            else if (status === '考') statusClass = 'status-exam';

            calendarDays.push({
                day: i,
                dateStr: dateStr,
                status: status,
                statusClass: statusClass,
                isToday: dateStr === todayStr,
                isSelected: dateStr === selectedDate,
                isCurrentMonth: false,
                isNextMonth: true
            });
        }

        this.setData({ calendarDays });
    },

    // 加载选中日期的数据
    loadSelectedDayData() {
        const { currentSquadron, selectedDate } = this.data;
        if (!selectedDate) return;

        const dayData = app.getDayStatus(currentSquadron, selectedDate);
        this.setData({
            selectedStatus: dayData.status,
            selectedNote: dayData.note || ''
        });
    },

    // 选择日期
    selectDay(e) {
        const dateStr = e.currentTarget.dataset.date;
        if (!dateStr) return;

        this.setData({
            selectedDate: dateStr,
            selectedDateDisplay: dateStr
        });

        this.generateCalendar();
        this.loadSelectedDayData();
    },

    // 设置状态
    setStatus(e) {
        const status = e.currentTarget.dataset.status;
        const { currentSquadron, selectedDate, selectedNote } = this.data;

        if (!selectedDate) {
            wx.showToast({ title: '请先选择日期', icon: 'none' });
            return;
        }

        app.saveDayStatus(currentSquadron, selectedDate, status, selectedNote);
        this.setData({ selectedStatus: status });
        this.generateCalendar();
    },

    // 删除状态（恢复默认）
    deleteStatus() {
        const { currentSquadron, selectedDate } = this.data;

        if (!selectedDate) {
            wx.showToast({ title: '请先选择日期', icon: 'none' });
            return;
        }

        app.saveDayStatus(currentSquadron, selectedDate, null, '');
        this.loadSelectedDayData();
        this.generateCalendar();

        wx.showToast({ title: '已恢复默认', icon: 'success' });
    },

    // 备注输入
    onNoteInput(e) {
        this.setData({ selectedNote: e.detail.value });
    },

    // 保存备注
    saveNote() {
        const { currentSquadron, selectedDate, selectedStatus, selectedNote } = this.data;
        if (!selectedDate) return;

        const dayData = app.getDayStatus(currentSquadron, selectedDate);
        const status = dayData.isDefault ? null : selectedStatus;

        if (selectedNote || status) {
            app.saveDayStatus(currentSquadron, selectedDate, status || dayData.status, selectedNote);
        }
    },

    // 上一月
    prevMonth() {
        let { currentYear, currentMonth } = this.data;
        currentMonth--;
        if (currentMonth < 1) {
            currentMonth = 12;
            currentYear--;
        }
        this.setData({ currentYear, currentMonth });
        this.generateCalendar();
    },

    // 下一月
    nextMonth() {
        let { currentYear, currentMonth } = this.data;
        currentMonth++;
        if (currentMonth > 12) {
            currentMonth = 1;
            currentYear++;
        }
        this.setData({ currentYear, currentMonth });
        this.generateCalendar();
    },

    // 返回今天
    goToday() {
        const today = new Date();
        this.setData({
            currentYear: today.getFullYear(),
            currentMonth: today.getMonth() + 1,
            selectedDate: this.formatDate(today),
            selectedDateDisplay: this.formatDate(today)
        });
        this.generateCalendar();
        this.loadSelectedDayData();
    },

    // 切换中队弹窗
    switchSquadron() {
        this.setData({ showSquadronModal: true });
    },

    // 关闭弹窗
    closeSquadronModal() {
        this.setData({ showSquadronModal: false });
    },

    preventClose() {
        // 阻止冒泡
    },

    // 更换中队
    changeSquadron(e) {
        const squadron = e.currentTarget.dataset.squadron;
        this.setData({
            currentSquadron: squadron,
            showSquadronModal: false
        });
        this.generateCalendar();
        this.loadSelectedDayData();
    },

    // 返回首页
    goBack() {
        wx.navigateBack();
    },

    // 导航到 DA42NG 任务书计算页面
    navigateToTaskbook() {
        wx.navigateTo({
            url: '/pages/taskbook/taskbook'
        });
    },

    // 导航到 DA40NG 任务书计算页面
    navigateToDA40NG() {
        wx.navigateTo({
            url: '/pages/da40ng/da40ng'
        });
    },

    // 触摸开始
    touchStart(e) {
        this.touchStartX = e.changedTouches[0].clientX;
        this.touchStartY = e.changedTouches[0].clientY;
    },

    // 触摸结束
    touchEnd(e) {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;

        const diffX = touchEndX - this.touchStartX;
        const diffY = touchEndY - this.touchStartY;

        // 判断是否为水平滑动 (X轴移动距离大于Y轴，且X轴移动距离大于阈值)
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
            if (diffX > 0) {
                // 向右滑 -> 上一个月
                this.prevMonth();
            } else {
                // 向左滑 -> 下一个月
                this.nextMonth();
            }
        }
    }
});
