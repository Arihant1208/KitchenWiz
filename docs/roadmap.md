# KitchenWiz Roadmap

This document outlines the development path for the KitchenWiz mobile app.

## Phase 1: Mobile Core & UI Refinement (COMPLETED)
- [x] Migration to Expo / React Native.
- [x] Local Storage (AsyncStorage) implementation.
- [x] Native Navigation (Tabs/Stack).
- [x] **Interactive Dashboard**: Direct navigation from stats to modules.
- [x] **Refined Chat UI**: Added timestamps, read receipts, and typing indicators.
- [x] **Quick suggestions**: Pre-defined chips for faster interaction.
- [x] **Visual Depth**: Shadow-based modern UI with asymmetric bubbles.

## Phase 2: Native Capabilities (UPCOMING)
- [ ] **Real Camera Integration**: Implement `expo-camera` for a dedicated receipt scanning view (currently using file picker).
- [ ] **Push Notifications**: Schedule local notifications 24 hours before items expire.
- [ ] **Haptic Feedback**: Add `expo-haptics` for tactile confirmation on button presses and list interactions.
- [ ] **Widget Support**: Home screen widgets showing "Today's Calories" or "Expiring Soon."

## Phase 3: Advanced Intelligence
- [ ] **Voice-to-Pantry**: Voice command mode to add items hands-free.
- [ ] **Nutritional API Integration**: Pulling precise macro-data for branded grocery items.
- [ ] **Shopping list sharing**: Shared household accounts via Supabase/Firebase.

## Phase 4: Ecosystem
- [ ] **Apple Health / Google Fit Sync**: Automatically sync calories burned and consumed.
- [ ] **Instacart/Grocer Export**: Direct "Buy now" integration for missing items.