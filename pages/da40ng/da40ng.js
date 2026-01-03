// pages/da40ng/da40ng.js
const app = getApp();

Page({
    data: {
        // 飞机选择 (单发飞机列表)
        aircrafts: ['B-120N', 'B-120R', 'B-10S0', 'B-121V', 'B-123T', 'B-10Z8', 'B-10U2', 'B-12C3', 'B-12E5', 'B-12EY', 'B-120Q', 'B-121U'],
        selectedAircraft: 'B-120N',

        // 飞机数据
        aircraftData: {
            emptyWeight: 940.2,
            emptyMoment: 2299.635
        },

        // 各飞机的基础数据 (根据载重数据明细表)
        // 基本重量 = 结构重量 + 标准机组(150kg)
        aircraftBaseData: {
            'B-120N': { emptyWeight: 940.2, emptyMoment: 2299.635, basicWeight: 1090.2 },
            'B-120R': { emptyWeight: 931.2, emptyMoment: 2268.51, basicWeight: 1081.2 },
            'B-10S0': { emptyWeight: 933.8, emptyMoment: 2281.3, basicWeight: 1083.8 },
            'B-121V': { emptyWeight: 919.8, emptyMoment: 2242.5, basicWeight: 1069.8 },
            'B-123T': { emptyWeight: 935.8, emptyMoment: 2292.148, basicWeight: 1085.8 },
            'B-10Z8': { emptyWeight: 935.4, emptyMoment: 2287.053, basicWeight: 1085.4 },
            'B-10U2': { emptyWeight: 916.3, emptyMoment: 2232.11, basicWeight: 1066.3 },
            'B-12C3': { emptyWeight: 928.8, emptyMoment: 2265.34, basicWeight: 1078.8 },
            'B-12E5': { emptyWeight: 928.9, emptyMoment: 2269.42, basicWeight: 1078.9 },
            'B-12EY': { emptyWeight: 925.7, emptyMoment: 2267.965, basicWeight: 1075.7 },
            'B-120Q': { emptyWeight: 930.1, emptyMoment: 2269.4, basicWeight: 1080.1 },
            'B-121U': { emptyWeight: 917.6, emptyMoment: 2238.94, basicWeight: 1067.6 }
        },

        // 机场数据
        airports: [],
        selectedAirport: 'ZHJM',
        temperature: '',

        // 距离计算结果
        showDistanceResult: false,
        takeoffRoll: '',
        takeoffDistance: '',
        landingRoll: '',
        landingDistance: '',

        // 力臂数据 (单位: 米) - DA40NG
        arms: {
            frontSeat: 2.30,
            rearSeat: 3.25,
            stdBaggage: 3.65,
            baggageTube: 4.32,
            shortBaggage: 3.97,
            fwdExtBaggage: 3.89,
            aftExtBaggage: 4.54,
            fuel: 2.63
        },

        // 输入质量值 (单发默认值)
        frontSeat: '150',
        rearSeat: '',
        stdBaggage: '',
        baggageTube: '',
        shortBaggage: '',
        fwdExtBaggage: '',
        aftExtBaggage: '',
        fuel: '124',

        // 计算的力矩值
        frontSeatMoment: '345.0',
        rearSeatMoment: '0.0',
        stdBaggageMoment: '0.0',
        baggageTubeMoment: '0.0',
        shortBaggageMoment: '0.0',
        fwdExtBaggageMoment: '0.0',
        aftExtBaggageMoment: '0.0',
        fuelMoment: '326.1',

        // 汇总数据
        zeroFuelWeight: '1090.2',
        zeroFuelMoment: '2644.6',
        totalWeight: '1214.2',
        totalMoment: '2970.7',

        // 重心位置
        zfwCG: '2.426',
        towCG: '2.447',

        // 动态计算的基本重量 (结构重量 + 机组重量)
        basicWeight: 1090.2
    },

    // DA40NG 起飞距离性能表 (1310kg)
    takeoffTable: {
        altitudesMeters: [0, 305, 610, 914, 1219, 1524, 1829, 2134, 2438, 2743, 3048],
        temperatures: [0, 10, 20, 30, 40, 50],
        groundRoll: [
            [365, 385, 410, 430, 460, 495],
            [390, 410, 435, 465, 500, 535],
            [415, 440, 465, 500, 540, 575],
            [440, 470, 500, 540, 580, 625],
            [470, 500, 540, 590, 630, 680],
            [505, 535, 585, 640, 685, null],
            [540, 585, 640, 700, 750, null],
            [580, 640, 700, 765, 820, null],
            [635, 700, 770, 845, 900, null],
            [695, 770, 850, 915, 990, null],
            [765, 850, 910, 995, null, null]
        ],
        distance15m: [
            [550, 580, 610, 640, 680, 720],
            [580, 610, 640, 680, 730, 770],
            [610, 640, 680, 730, 780, 830],
            [650, 680, 720, 780, 840, 890],
            [690, 720, 780, 840, 900, 960],
            [730, 770, 840, 910, 970, null],
            [770, 830, 900, 980, 1040, null],
            [820, 900, 980, 1060, 1130, null],
            [890, 970, 1060, 1160, 1230, null],
            [970, 1060, 1160, 1250, 1330, null],
            [1050, 1160, 1240, 1340, null, null]
        ]
    },

    // DA40NG 着陆距离性能表 (1310kg)
    landingTable: {
        altitudesMeters: [0, 305, 610, 914, 1219, 1524, 1829, 2134, 2438, 2743, 3048],
        temperatures: [0, 10, 20, 30, 40, 50],
        groundRoll: [
            [305, 315, 325, 335, 355, 375],
            [315, 325, 335, 350, 370, 395],
            [325, 335, 350, 370, 390, 415],
            [335, 350, 365, 385, 410, 435],
            [350, 360, 380, 405, 430, 455],
            [360, 375, 400, 425, 450, null],
            [375, 395, 420, 445, 475, null],
            [400, 430, 460, 485, 515, null],
            [455, 485, 520, 550, 585, null],
            [520, 555, 585, 625, 660, null],
            [580, 620, 655, 695, null, null]
        ],
        distance15m: [
            [620, 650, 670, 680, 720, 760],
            [640, 660, 680, 700, 740, 790],
            [650, 670, 690, 730, 770, 810],
            [670, 690, 710, 750, 800, 840],
            [680, 700, 740, 780, 830, 870],
            [700, 720, 770, 810, 860, null],
            [710, 750, 790, 840, 890, null],
            [750, 790, 840, 890, 940, null],
            [810, 870, 920, 970, 1020, null],
            [890, 950, 1000, 1060, 1120, null],
            [970, 1030, 1090, 1140, null, null]
        ]
    },

    onLoad() {
        const airports = app.globalData.airports.da40ng;
        const baseData = this.data.aircraftBaseData[this.data.selectedAircraft];

        this.setData({
            airports: airports,
            selectedAirport: airports[0].code,
            aircraftData: {
                emptyWeight: baseData.emptyWeight,
                emptyMoment: baseData.emptyMoment
            }
        });

        this.calculateWeightBalance();
    },

    onReady() {
        this.drawCGChart();
    },

    // 选择飞机
    selectAircraft(e) {
        const aircraft = e.currentTarget.dataset.aircraft;
        const baseData = this.data.aircraftBaseData[aircraft];

        this.setData({
            selectedAircraft: aircraft,
            aircraftData: {
                emptyWeight: baseData.emptyWeight,
                emptyMoment: baseData.emptyMoment
            },
            skipBasicWeightToast: true // 切换飞机时不显示提示
        });

        this.calculateWeightBalance();
    },

    // 选择机场
    selectAirport(e) {
        const code = e.currentTarget.dataset.code;
        this.setData({
            selectedAirport: code,
            showDistanceResult: false
        });
    },

    // 温度输入
    onTempInput(e) {
        this.setData({
            temperature: e.detail.value,
            showDistanceResult: false
        });
    },

    // 计算距离
    calculateDistance() {
        const { selectedAirport, temperature, airports } = this.data;

        if (!temperature) {
            wx.showToast({ title: '请输入气温', icon: 'none' });
            return;
        }

        const temp = parseFloat(temperature);
        if (isNaN(temp)) {
            wx.showToast({ title: '请输入有效的气温', icon: 'none' });
            return;
        }

        const airport = airports.find(a => a.code === selectedAirport);
        const elevation = airport ? airport.elevation : 0;

        const takeoffRoll = this.interpolateDistance(this.takeoffTable, 'groundRoll', elevation, temp);
        const takeoffDistance = this.interpolateDistance(this.takeoffTable, 'distance15m', elevation, temp);
        const landingRoll = this.interpolateDistance(this.landingTable, 'groundRoll', elevation, temp);
        const landingDistance = this.interpolateDistance(this.landingTable, 'distance15m', elevation, temp);

        if (takeoffRoll === null || takeoffDistance === null) {
            wx.showToast({ title: '超出性能表范围', icon: 'none' });
            return;
        }

        this.setData({
            showDistanceResult: true,
            takeoffRoll: takeoffRoll.toFixed(0),
            takeoffDistance: takeoffDistance.toFixed(0),
            landingRoll: landingRoll ? landingRoll.toFixed(0) : '-',
            landingDistance: landingDistance ? landingDistance.toFixed(0) : '-'
        });
    },

    // 双线性插值
    interpolateDistance(table, dataType, elevationMeters, temperature) {
        const altMeters = table.altitudesMeters;
        const temps = table.temperatures;
        const data = table[dataType];

        const clampedTemp = Math.max(temps[0], Math.min(temps[temps.length - 1], temperature));
        const clampedAlt = Math.max(altMeters[0], Math.min(altMeters[altMeters.length - 1], elevationMeters));

        let altLowIdx = 0;
        for (let i = 0; i < altMeters.length - 1; i++) {
            if (clampedAlt >= altMeters[i] && clampedAlt <= altMeters[i + 1]) {
                altLowIdx = i;
                break;
            }
        }
        const altHighIdx = Math.min(altLowIdx + 1, altMeters.length - 1);

        let tempLowIdx = 0;
        for (let i = 0; i < temps.length - 1; i++) {
            if (clampedTemp >= temps[i] && clampedTemp <= temps[i + 1]) {
                tempLowIdx = i;
                break;
            }
        }
        const tempHighIdx = Math.min(tempLowIdx + 1, temps.length - 1);

        const v11 = data[altLowIdx][tempLowIdx];
        const v12 = data[altLowIdx][tempHighIdx];
        const v21 = data[altHighIdx][tempLowIdx];
        const v22 = data[altHighIdx][tempHighIdx];

        if (v11 === null || v12 === null || v21 === null || v22 === null) {
            if (v11 !== null && v21 !== null) {
                const altRatio = (clampedAlt - altMeters[altLowIdx]) / (altMeters[altHighIdx] - altMeters[altLowIdx] || 1);
                return v11 + (v21 - v11) * altRatio;
            }
            return null;
        }

        const altRange = altMeters[altHighIdx] - altMeters[altLowIdx];
        const tempRange = temps[tempHighIdx] - temps[tempLowIdx];
        const altRatio = altRange > 0 ? (clampedAlt - altMeters[altLowIdx]) / altRange : 0;
        const tempRatio = tempRange > 0 ? (clampedTemp - temps[tempLowIdx]) / tempRange : 0;

        const v1 = v11 + (v12 - v11) * tempRatio;
        const v2 = v21 + (v22 - v21) * tempRatio;
        return v1 + (v2 - v1) * altRatio;
    },

    // 输入处理函数
    onFrontSeatInput(e) {
        this.setData({ frontSeat: e.detail.value });
        this.calculateWeightBalance();
    },

    onRearSeatInput(e) {
        this.setData({ rearSeat: e.detail.value });
        this.calculateWeightBalance();
    },

    onStdBaggageInput(e) {
        this.setData({ stdBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onBaggageTubeInput(e) {
        this.setData({ baggageTube: e.detail.value });
        this.calculateWeightBalance();
    },

    onShortBaggageInput(e) {
        this.setData({ shortBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onFwdExtBaggageInput(e) {
        this.setData({ fwdExtBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onAftExtBaggageInput(e) {
        this.setData({ aftExtBaggage: e.detail.value });
        this.calculateWeightBalance();
    },

    onFuelInput(e) {
        this.setData({ fuel: e.detail.value });
        this.calculateWeightBalance();
    },

    // 计算载重平衡
    calculateWeightBalance() {
        const { arms, aircraftData } = this.data;

        const frontSeat = parseFloat(this.data.frontSeat) || 0;
        const rearSeat = parseFloat(this.data.rearSeat) || 0;
        const stdBaggage = parseFloat(this.data.stdBaggage) || 0;
        const baggageTube = parseFloat(this.data.baggageTube) || 0;
        const shortBaggage = parseFloat(this.data.shortBaggage) || 0;
        const fwdExtBaggage = parseFloat(this.data.fwdExtBaggage) || 0;
        const aftExtBaggage = parseFloat(this.data.aftExtBaggage) || 0;
        const fuel = parseFloat(this.data.fuel) || 0;

        const frontSeatMoment = frontSeat * arms.frontSeat;
        const rearSeatMoment = rearSeat * arms.rearSeat;
        const stdBaggageMoment = stdBaggage * arms.stdBaggage;
        const baggageTubeMoment = baggageTube * arms.baggageTube;
        const shortBaggageMoment = shortBaggage * arms.shortBaggage;
        const fwdExtBaggageMoment = fwdExtBaggage * arms.fwdExtBaggage;
        const aftExtBaggageMoment = aftExtBaggage * arms.aftExtBaggage;
        const fuelMoment = fuel * arms.fuel;

        const zeroFuelWeight = aircraftData.emptyWeight + frontSeat + rearSeat +
            stdBaggage + baggageTube + shortBaggage + fwdExtBaggage + aftExtBaggage;

        const zeroFuelMoment = aircraftData.emptyMoment + frontSeatMoment + rearSeatMoment +
            stdBaggageMoment + baggageTubeMoment + shortBaggageMoment + fwdExtBaggageMoment + aftExtBaggageMoment;

        const totalWeight = zeroFuelWeight + fuel;
        const totalMoment = zeroFuelMoment + fuelMoment;

        const zfwCG = zeroFuelWeight > 0 ? zeroFuelMoment / zeroFuelWeight : 0;
        const towCG = totalWeight > 0 ? totalMoment / totalWeight : 0;

        // 计算动态基本重量 = 结构重量 + 机组重量(frontSeat)
        const newBasicWeight = parseFloat((aircraftData.emptyWeight + frontSeat).toFixed(1));
        const oldBasicWeight = this.data.basicWeight;

        // 检测基本重量是否变化
        const basicWeightChanged = Math.abs(newBasicWeight - oldBasicWeight) > 0.01;

        this.setData({
            frontSeatMoment: frontSeatMoment.toFixed(3),
            rearSeatMoment: rearSeatMoment.toFixed(3),
            stdBaggageMoment: stdBaggageMoment.toFixed(3),
            baggageTubeMoment: baggageTubeMoment.toFixed(3),
            shortBaggageMoment: shortBaggageMoment.toFixed(3),
            fwdExtBaggageMoment: fwdExtBaggageMoment.toFixed(3),
            aftExtBaggageMoment: aftExtBaggageMoment.toFixed(3),
            fuelMoment: fuelMoment.toFixed(3),
            zeroFuelWeight: zeroFuelWeight.toFixed(3),
            zeroFuelMoment: zeroFuelMoment.toFixed(3),
            totalWeight: totalWeight.toFixed(3),
            totalMoment: totalMoment.toFixed(3),
            zfwCG: zfwCG.toFixed(3),
            towCG: towCG.toFixed(3),
            basicWeight: newBasicWeight
        });

        // 如果基本重量变化且不是切换飞机，提示用户
        if (basicWeightChanged && oldBasicWeight > 0 && !this.data.skipBasicWeightToast) {
            wx.showToast({
                title: '基本重量已更新: ' + newBasicWeight + ' kg',
                icon: 'none',
                duration: 2000
            });
        }
        // 重置标记
        if (this.data.skipBasicWeightToast) {
            this.setData({ skipBasicWeightToast: false });
        }

        this.drawCGChart();
    },

    // 绘制CG包线图 - DA40NG (像素级精确复刻参考图)
    drawCGChart() {
        const ctx = wx.createCanvasContext('cgChart');

        // 获取屏幕宽度以自适应
        const sysInfo = wx.getSystemInfoSync();
        const containerPadding = 48 * (sysInfo.windowWidth / 750);
        const width = sysInfo.windowWidth - containerPadding;

        // 边距设置：左侧kg轴，右侧lb轴，上方in轴，下方m轴
        const margin = { left: 40, right: 35, top: 35, bottom: 35 };

        // 参考图分析：Y轴范围940-1310，共370kg。X轴2.40-2.56，共0.16m
        // 参考图格子比例约为 高:宽 = 1.2:1 (竖长方形)
        // 计算: 一个格子是 0.02m (X) 和 约50kg (Y)
        // 8个X格，约7.4个Y格 (370/50)
        // 所以高度比 = 7.4/8 ≈ 0.925，但视觉上格子稍高
        // 参考图实际比例约 0.8-0.9
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = chartWidth * 0.9; // 调整为0.9以匹配参考图竖长格子
        const height = chartHeight + margin.top + margin.bottom;

        // 异步更新canvas高度
        if (Math.abs((this.data.canvasHeight || 0) - height) > 1) {
            this.setData({ canvasHeight: height }, () => {
                this.drawCGChart();
            });
            return;
        }

        // 精确数据范围 (匹配参考图)
        const minCG = 2.40;
        const maxCG = 2.56;
        const minWeight = 940;
        const maxWeight = 1310; // 参考图顶部是1310

        const cgToX = (cg) => margin.left + ((cg - minCG) / (maxCG - minCG)) * chartWidth;
        const weightToY = (weight) => margin.top + chartHeight - ((weight - minWeight) / (maxWeight - minWeight)) * chartHeight;

        // 白色背景
        ctx.setFillStyle('#FFFFFF');
        ctx.fillRect(0, 0, width, height);

        // === 绘制网格线 (参考图所有横线位置) ===
        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(0.5);

        // 垂直网格 (每0.02m - 参考图有9条竖线)
        for (let cg = 2.40; cg <= 2.56 + 0.001; cg += 0.02) {
            const x = cgToX(cg);
            ctx.beginPath();
            ctx.moveTo(x, margin.top);
            ctx.lineTo(x, height - margin.bottom);
            ctx.stroke();
        }

        // 水平网格 (参考图横线，不含1080)
        const horizontalGridLines = [940, 1000, 1100, 1150, 1200, 1280, 1300, 1310];
        horizontalGridLines.forEach(w => {
            const y = weightToY(w);
            ctx.beginPath();
            ctx.moveTo(margin.left, y);
            ctx.lineTo(width - margin.right, y);
            ctx.stroke();
        });

        // === DA40NG CG包线 (严格按照手册规格) ===
        // Most forward CG:
        //   2.40 m from 940 kg to 1080 kg
        //   2.46 m at 1280 kg
        //   If MAM 40-662: 2.469 m at 1310 kg
        // Most rearward CG:
        //   2.53 m from 940 kg to 1310 kg
        // Linear variation between these values
        const envelope = [
            { cg: 2.40, weight: 940 },    // 左下
            { cg: 2.40, weight: 1080 },   // 左边垂直段顶点
            { cg: 2.46, weight: 1280 },   // 斜线中间点 (规格明确)
            { cg: 2.469, weight: 1310 },  // 左上顶点 (MAM 40-662)
            { cg: 2.53, weight: 1310 },   // 右上顶点
            { cg: 2.53, weight: 940 },    // 右下顶点
            { cg: 2.40, weight: 940 }     // 闭合
        ];

        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(2);
        ctx.beginPath();
        ctx.moveTo(cgToX(envelope[0].cg), weightToY(envelope[0].weight));
        for (let i = 1; i < envelope.length; i++) {
            ctx.lineTo(cgToX(envelope[i].cg), weightToY(envelope[i].weight));
        }
        ctx.stroke();
        // 不填充，保持与参考图一致（参考图包线内无填充）

        // === 限制线和标签 ===
        ctx.setFontSize(7);
        ctx.setFillStyle('#000000');

        // MTOM 1310 标签 (顶部)
        ctx.fillText('If MAM 40-662 is installed: MTOM 1310 kg (2888 lb)', cgToX(2.42), weightToY(1310) - 3);

        // 1265kg 限制线 (虚线)
        const y1265 = weightToY(1265);
        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(0.5);
        ctx.setLineDash([2, 2], 0);
        ctx.beginPath();
        ctx.moveTo(cgToX(2.427), y1265); // 从包线斜边开始
        ctx.lineTo(cgToX(2.53), y1265);
        ctx.stroke();
        ctx.setLineDash([], 0);
        ctx.fillText('if MAM 40-574 or OAM 40-334 is installed:', cgToX(2.43), y1265 - 8);
        ctx.fillText('Max Zero Fuel Mass 1265 kg (2789 lb)', cgToX(2.43), y1265 - 1);

        // 1200kg 限制线 (虚线)
        const y1200 = weightToY(1200);
        ctx.setLineDash([2, 2], 0);
        ctx.beginPath();
        ctx.moveTo(cgToX(2.418), y1200); // 从包线斜边开始
        ctx.lineTo(cgToX(2.53), y1200);
        ctx.stroke();
        ctx.setLineDash([], 0);
        ctx.fillText('Max Zero Fuel Mass 1200 kg (2645 lb)', cgToX(2.43), y1200 - 1);


        // --- 绘制坐标轴框 ---
        ctx.setStrokeStyle('#000000');
        ctx.setLineWidth(1);
        ctx.beginPath();
        // 左
        ctx.moveTo(margin.left, margin.top);
        ctx.lineTo(margin.left, height - margin.bottom);
        // 下
        ctx.lineTo(width - margin.right, height - margin.bottom);
        // 右
        ctx.lineTo(width - margin.right, margin.top);
        // 上 (Top Axis)
        ctx.lineTo(margin.left, margin.top);
        ctx.stroke();

        // --- 坐标轴刻度 ---

        // Bottom X Axis (Meter) - 2.40 to 2.56
        ctx.setFontSize(10);
        ctx.setTextAlign('center');
        ctx.setFillStyle('#000000');
        for (let cg = 2.40; cg <= 2.56 + 0.001; cg += 0.02) {
            const x = cgToX(cg);
            ctx.beginPath();
            ctx.moveTo(x, height - margin.bottom);
            ctx.lineTo(x, height - margin.bottom + 5);
            ctx.stroke();
            ctx.fillText(cg.toFixed(2), x, height - margin.bottom + 16);
        }
        ctx.fillText('Center of Gravity Position [m]', width / 2, height - 2);

        // Top X Axis (Inches)
        ctx.beginPath();
        for (let inch = 94; inch <= 101; inch++) {
            const m = inch / 39.3701;
            if (m >= 2.40 && m <= 2.56) {
                const x = cgToX(m);
                ctx.moveTo(x, margin.top);
                ctx.lineTo(x, margin.top - 5);
                ctx.fillText(inch.toString(), x, margin.top - 8);
            }
        }
        ctx.stroke();
        ctx.fillText('Center of Gravity Position [in]', width / 2, margin.top - 20);

        // Left Y Axis (kg): Specific List [940, 1000, 1080, 1100, 1150, 1200, 1280, 1300, 1310]
        ctx.setTextAlign('right');
        ctx.setTextBaseline('middle');
        const leftLabels = [940, 1000, 1080, 1100, 1150, 1200, 1280, 1300, 1310];
        leftLabels.forEach(w => {
            const y = weightToY(w);
            ctx.beginPath();
            ctx.moveTo(margin.left, y);
            ctx.lineTo(margin.left - 5, y); // Outside tick
            ctx.stroke();
            ctx.fillText(w.toString(), margin.left - 8, y);
        });

        // Right Y Axis (lb): [2000, 2200, 2400, 2600, 2800]
        ctx.setTextAlign('left');
        const rightLabelsLb = [2000, 2200, 2400, 2600, 2800];
        rightLabelsLb.forEach(lb => {
            const kg = lb * 0.45359237;
            if (kg >= minWeight) { // Only draw if >= minWeight
                const y = weightToY(kg);
                ctx.beginPath();
                ctx.moveTo(width - margin.right, y);
                ctx.lineTo(width - margin.right + 5, y); // Outside tick right
                ctx.stroke();
                ctx.fillText(lb.toString(), width - margin.right + 8, y);
            }
        });

        // Axis Titles
        ctx.save();
        ctx.translate(10, height / 2 + 30);
        ctx.rotate(-Math.PI / 2);
        ctx.setTextAlign('center');
        ctx.fillText('Flight Mass [kg]', 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(width - 5, height / 2 + 30);
        ctx.rotate(Math.PI / 2);
        ctx.setTextAlign('center');
        ctx.fillText('Flight Mass [lb]', 0, 0);
        ctx.restore();

        // 绘制状态点
        const zfwCG = parseFloat(this.data.zfwCG) || 2.43;
        const zfwWeight = parseFloat(this.data.zeroFuelWeight) || 1090;
        const towCG = parseFloat(this.data.towCG) || 2.45;
        const towWeight = parseFloat(this.data.totalWeight) || 1214;

        const zfwX = cgToX(zfwCG);
        const zfwY = weightToY(zfwWeight);
        const towX = cgToX(towCG);
        const towY = weightToY(towWeight);

        // 绘制ZFW到TOW的虚线
        ctx.setStrokeStyle('#333333');
        ctx.setLineWidth(1);
        ctx.setLineDash([4, 3], 0);
        ctx.beginPath();
        ctx.moveTo(zfwX, zfwY);
        ctx.lineTo(towX, towY);
        ctx.stroke();
        ctx.setLineDash([], 0);

        // 绘制ZFW点 (X标记) - 红色
        ctx.setStrokeStyle('#DC2626'); // 红色
        ctx.setLineWidth(2);
        const markSize = 5;

        // ZFW X标记
        ctx.beginPath();
        ctx.moveTo(zfwX - markSize, zfwY - markSize);
        ctx.lineTo(zfwX + markSize, zfwY + markSize);
        ctx.moveTo(zfwX + markSize, zfwY - markSize);
        ctx.lineTo(zfwX - markSize, zfwY + markSize);
        ctx.stroke();

        // TOW X标记 - 蓝色
        ctx.setStrokeStyle('#2563EB'); // 蓝色
        ctx.beginPath();
        ctx.moveTo(towX - markSize, towY - markSize);
        ctx.lineTo(towX + markSize, towY + markSize);
        ctx.moveTo(towX + markSize, towY - markSize);
        ctx.lineTo(towX - markSize, towY + markSize);
        ctx.stroke();


        ctx.draw();
    },

    // 放大查看图表
    viewChart() {
        wx.canvasToTempFilePath({
            canvasId: 'cgChart',
            success: (res) => {
                wx.previewImage({
                    urls: [res.tempFilePath],
                    current: res.tempFilePath
                });
            },
            fail: (err) => {
                console.error("导出图表失败", err);
                wx.showToast({
                    title: '无法放大查看',
                    icon: 'none'
                });
            }
        }, this);
    },

    // 重置数据
    resetData() {
        const baseData = this.data.aircraftBaseData[this.data.selectedAircraft];
        this.setData({
            temperature: '',
            showDistanceResult: false,
            frontSeat: '150',
            rearSeat: '',
            stdBaggage: '',
            baggageTube: '',
            shortBaggage: '',
            fwdExtBaggage: '',
            aftExtBaggage: '',
            fuel: '124'
        });
        this.calculateWeightBalance();
        wx.showToast({ title: '数据已重置', icon: 'success' });
    },

    // 返回
    goBack() {
        wx.navigateBack();
    }
});
