import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Database, Bell, Shield, Settings, Coffee } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';
import { toast } from 'sonner';
import { apiService } from '../../services/api';

export const SystemSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    // Café Settings
    cafeName: 'Smart Café',
    cafeAddress: 'Riyadh, Saudi Arabia',
    cafePhone: '+966501234567',
    cafeEmail: 'info@smartcafe.sa',
    taxRate: 15,
    
    // Order Settings
    maxOrderItems: 10,
    preparationTime: 15,
    deliveryFee: 10,
    minOrderAmount: 25,
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: true,
    pushNotifications: true,
    orderAlerts: true,
    
    // System Settings
    autoBackup: true,
    backupFrequency: 'daily',
    sessionTimeout: 30,
    darkMode: false,
  });

  const handleSave = async () => {
    try {
      await apiService.saveSettings(settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings');
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings?')) {
      setSettings({
        cafeName: 'Smart Café',
        cafeAddress: 'Riyadh, Saudi Arabia',
        cafePhone: '+966501234567',
        cafeEmail: 'info@smartcafe.sa',
        taxRate: 15,
        maxOrderItems: 10,
        preparationTime: 15,
        deliveryFee: 10,
        minOrderAmount: 25,
        emailNotifications: true,
        smsNotifications: true,
        pushNotifications: true,
        orderAlerts: true,
        autoBackup: true,
        backupFrequency: 'daily',
        sessionTimeout: 30,
        darkMode: false,
      });
      toast.success('Settings reset successfully');
    }
  };

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This will delete all users and added products.')) {
      apiService.clearAllData();
      toast.success('All data cleared and system reset');
      // Reload page to show default data
      window.location.reload();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl mb-2" style={{ color: '#8B4513' }}>
            System Settings
          </h2>
          <p className="text-gray-600">Customize and manage café settings</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button 
            variant="outline" 
            onClick={handleClearAllData}
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            Clear All Data
          </Button>
          <Button onClick={handleSave} style={{ backgroundColor: '#8B4513' }}>
            <Save className="w-4 h-4 ml-2" />
            Save Settings
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Café Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coffee className="w-5 h-5" />
              Café Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cafeName">Café Name</Label>
              <Input
                id="cafeName"
                value={settings.cafeName}
                onChange={(e) => setSettings(prev => ({ ...prev, cafeName: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cafeAddress">Address</Label>
              <Textarea
                id="cafeAddress"
                value={settings.cafeAddress}
                onChange={(e) => setSettings(prev => ({ ...prev, cafeAddress: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cafePhone">Phone Number</Label>
                <Input
                  id="cafePhone"
                  value={settings.cafePhone}
                  onChange={(e) => setSettings(prev => ({ ...prev, cafePhone: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cafeEmail">Email</Label>
                <Input
                  id="cafeEmail"
                  type="email"
                  value={settings.cafeEmail}
                  onChange={(e) => setSettings(prev => ({ ...prev, cafeEmail: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxRate">Tax Rate (%)</Label>
              <Input
                id="taxRate"
                type="number"
                min="0"
                max="100"
                value={settings.taxRate}
                onChange={(e) => setSettings(prev => ({ ...prev, taxRate: parseFloat(e.target.value) }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Order Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Order Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxOrderItems">Max Items per Order</Label>
                <Input
                  id="maxOrderItems"
                  type="number"
                  min="1"
                  value={settings.maxOrderItems}
                  onChange={(e) => setSettings(prev => ({ ...prev, maxOrderItems: parseInt(e.target.value) }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="preparationTime">Preparation Time (minutes)</Label>
                <Input
                  id="preparationTime"
                  type="number"
                  min="1"
                  value={settings.preparationTime}
                  onChange={(e) => setSettings(prev => ({ ...prev, preparationTime: parseInt(e.target.value) }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deliveryFee">Delivery Fee (SAR)</Label>
                <Input
                  id="deliveryFee"
                  type="number"
                  min="0"
                  step="0.1"
                  value={settings.deliveryFee}
                  onChange={(e) => setSettings(prev => ({ ...prev, deliveryFee: parseFloat(e.target.value) }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minOrderAmount">Minimum Order Amount (SAR)</Label>
                <Input
                  id="minOrderAmount"
                  type="number"
                  min="0"
                  step="0.1"
                  value={settings.minOrderAmount}
                  onChange={(e) => setSettings(prev => ({ ...prev, minOrderAmount: parseFloat(e.target.value) }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notification Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="emailNotifications">Email Notifications</Label>
              <Switch
                id="emailNotifications"
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, emailNotifications: checked }))}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="smsNotifications">SMS Notifications</Label>
              <Switch
                id="smsNotifications"
                checked={settings.smsNotifications}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, smsNotifications: checked }))}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="pushNotifications">Push Notifications</Label>
              <Switch
                id="pushNotifications"
                checked={settings.pushNotifications}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, pushNotifications: checked }))}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="orderAlerts">New Order Alerts</Label>
              <Switch
                id="orderAlerts"
                checked={settings.orderAlerts}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, orderAlerts: checked }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* System Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              System Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="autoBackup">Auto Backup</Label>
              <Switch
                id="autoBackup"
                checked={settings.autoBackup}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoBackup: checked }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="backupFrequency">Backup Frequency</Label>
              <Select 
                value={settings.backupFrequency} 
                onValueChange={(value) => setSettings(prev => ({ ...prev, backupFrequency: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly">Hourly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                min="5"
                max="120"
                value={settings.sessionTimeout}
                onChange={(e) => setSettings(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) }))}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="darkMode">Dark Mode</Label>
              <Switch
                id="darkMode"
                checked={settings.darkMode}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, darkMode: checked }))}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Shield className="w-6 h-6" />
              Change Password
            </Button>
            
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Database className="w-6 h-6" />
              Create Backup
            </Button>
            
            <Button variant="outline" className="h-20 flex-col gap-2">
              <Settings className="w-6 h-6" />
              Reset System
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};