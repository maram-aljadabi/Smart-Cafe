import React from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Coffee, MapPin, Phone, ArrowRight, Utensils } from 'lucide-react';

interface QRLandingProps {
  tableNumber: string;
  onStartOrdering: () => void;
  onCallWaiter: () => void;
}

export function QRLanding({ tableNumber, onStartOrdering, onCallWaiter }: QRLandingProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border p-6 text-center shadow-cafe">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Coffee className="w-8 h-8 text-primary" />
            <h1 className="text-2xl text-foreground">Smart Café</h1>
          </div>
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>Table {tableNumber}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center spacing-mobile">
        <div className="max-w-md mx-auto w-full space-y-6">
          {/* Welcome Message */}
          <Card className="cafe-card text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Utensils className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl text-foreground mb-2">Welcome to Smart Café!</h2>
              <p className="text-muted-foreground">
                You're seated at Table {tableNumber}. Ready to order some delicious drinks and treats?
              </p>
            </CardContent>
          </Card>

          {/* Main Actions */}
          <div className="space-y-4">
            <Button 
              onClick={onStartOrdering}
              className="w-full h-16 text-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-cafe hover:shadow-cafe-lg transition-all"
            >
              <Coffee className="w-6 h-6 mr-3" />
              Start Ordering
              <ArrowRight className="w-5 h-5 ml-auto" />
            </Button>

            <Button 
              onClick={onCallWaiter}
              variant="outline"
              className="w-full h-12 touch-target"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call Waiter
            </Button>
          </div>

          {/* Info */}
          <Card className="cafe-card">
            <CardContent className="p-6">
              <h3 className="text-lg text-foreground mb-4">How it works:</h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs">1</div>
                  <span>Browse our menu and customize your drinks</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs">2</div>
                  <span>Add items to your cart and place your order</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs">3</div>
                  <span>Track your order status in real-time</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs">4</div>
                  <span>Enjoy your fresh drinks and food!</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center p-4 text-xs text-muted-foreground">
        <p>Need help? Call our staff or visit the counter</p>
      </div>
    </div>
  );
}