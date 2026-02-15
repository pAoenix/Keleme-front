<template>
  <view class="container">
    <view class="header">
      <text class="title">渴了么 🥤</text>
      <text class="date">{{ currentDate }}</text>
    </view>
    
    <view class="status-card">
      <view class="status-item">
        <text class="status-label">今日饮水量</text>
        <text class="status-value">{{ todayAmount }}ml</text>
      </view>
      <view class="status-item">
        <text class="status-label">下次提醒</text>
        <text class="status-value">{{ nextReminderTime }}</text>
      </view>
    </view>
    
    <view class="action-area">
      <button class="drink-btn" @click="recordDrink">已喝水</button>
      <text class="hint">每次记录增加200ml</text>
    </view>
    
    <view class="history-section">
      <text class="section-title">最近喝水记录</text>
      <view class="history-list">
        <view class="history-item" v-for="(item, index) in drinkHistory" :key="index">
          <text class="history-time">{{ item.time }}</text>
          <text class="history-amount">+{{ item.amount }}ml</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      currentDate: '',
      todayAmount: 0,
      nextReminderTime: '',
      drinkHistory: [],
      reminderInterval: null,
      checkInterval: null,
      lastReminderTime: null
    }
  },
  onLoad() {
    this.initApp()
  },
  onUnload() {
    // 清除定时器
    if (this.reminderInterval) {
      clearInterval(this.reminderInterval)
    }
    if (this.checkInterval) {
      clearInterval(this.checkInterval)
    }
  },
  methods: {
    initApp() {
      // 初始化日期
      this.updateCurrentDate()
      
      // 加载今日饮水量
      this.loadTodayAmount()
      
      // 初始化下次提醒时间
      this.calculateNextReminder()
      
      // 启动提醒定时器
      this.startReminders()
      
      // 启动检查定时器（每10分钟检查一次是否需要再次提醒）
      this.startCheckInterval()
    },
    updateCurrentDate() {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      this.currentDate = `${year}-${month}-${day}`
    },
    loadTodayAmount() {
      // 从本地存储加载今日饮水量
      const storageKey = `drinkAmount_${this.currentDate}`
      const storedAmount = uni.getStorageSync(storageKey)
      this.todayAmount = storedAmount || 0
      
      // 加载最近喝水记录
      const historyKey = `drinkHistory_${this.currentDate}`
      const storedHistory = uni.getStorageSync(historyKey)
      this.drinkHistory = storedHistory || []
    },
    saveTodayAmount() {
      // 保存今日饮水量到本地存储
      const storageKey = `drinkAmount_${this.currentDate}`
      uni.setStorageSync(storageKey, this.todayAmount)
      
      // 保存喝水记录
      const historyKey = `drinkHistory_${this.currentDate}`
      uni.setStorageSync(historyKey, this.drinkHistory)
    },
    recordDrink() {
      // 记录饮水量
      const amount = 200
      this.todayAmount += amount
      
      // 添加到历史记录
      const now = new Date()
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      this.drinkHistory.unshift({ time, amount })
      
      // 限制历史记录数量
      if (this.drinkHistory.length > 10) {
        this.drinkHistory = this.drinkHistory.slice(0, 10)
      }
      
      // 保存数据
      this.saveTodayAmount()
      
      // 重新计算下次提醒时间
      this.calculateNextReminder()
      
      // 显示提示
      uni.showToast({
        title: '已记录饮水量',
        icon: 'success'
      })
    },
    calculateNextReminder() {
      // 计算下次提醒时间（当前时间后120分钟）
      const now = new Date()
      const nextReminder = new Date(now.getTime() + 120 * 60 * 1000)
      const hours = String(nextReminder.getHours()).padStart(2, '0')
      const minutes = String(nextReminder.getMinutes()).padStart(2, '0')
      this.nextReminderTime = `${hours}:${minutes}`
      this.lastReminderTime = nextReminder
    },
    startReminders() {
      // 启动提醒定时器
      this.reminderInterval = setInterval(() => {
        this.checkReminder()
      }, 60 * 1000) // 每分钟检查一次
    },
    startCheckInterval() {
      // 启动10分钟后再次提醒的检查
      this.checkInterval = setInterval(() => {
        this.checkFollowUpReminder()
      }, 60 * 1000) // 每分钟检查一次
    },
    checkReminder() {
      const now = new Date()
      if (this.lastReminderTime && now >= this.lastReminderTime) {
        this.showReminder()
      }
    },
    checkFollowUpReminder() {
      // 检查是否需要10分钟后再次提醒
      // 这里简化处理，实际项目中可能需要更复杂的逻辑
    },
    showReminder() {
      // 显示提醒
      uni.showModal({
        title: '喝水提醒',
        content: '该喝水了！保持健康的饮水习惯',
        confirmText: '已喝水',
        cancelText: '稍后提醒',
        success: (res) => {
          if (res.confirm) {
            // 用户确认已喝水
            this.recordDrink()
          } else {
            // 用户选择稍后提醒，10分钟后再次提醒
            setTimeout(() => {
              this.showReminder()
            }, 10 * 60 * 1000)
          }
        }
      })
    }
  }
}
</script>

<style>
.container { padding: 20px; background-color: #f8f8f8; min-height: 100vh; }
.header { margin-bottom: 30px; text-align: center; }
.title { font-size: 28px; font-weight: bold; color: #333; }
.date { font-size: 16px; color: #666; display: block; margin-top: 10px; }

.status-card { background: white; border-radius: 15px; padding: 20px; margin-bottom: 30px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); }
.status-item { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.status-item:last-child { margin-bottom: 0; }
.status-label { font-size: 16px; color: #666; }
.status-value { font-size: 20px; font-weight: bold; color: #333; }

.action-area { text-align: center; margin-bottom: 40px; }
.drink-btn { background: #007aff; color: white; font-size: 18px; font-weight: bold; border-radius: 25px; padding: 15px 40px; margin-bottom: 10px; }
.hint { font-size: 14px; color: #999; }

.history-section { margin-top: 20px; }
.section-title { font-size: 18px; font-weight: bold; color: #333; margin-bottom: 15px; }
.history-list { background: white; border-radius: 15px; padding: 15px; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); }
.history-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
.history-item:last-child { border-bottom: none; }
.history-time { font-size: 14px; color: #666; }
.history-amount { font-size: 14px; color: #007aff; font-weight: bold; }
</style>