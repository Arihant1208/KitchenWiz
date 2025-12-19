import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, Animated, ScrollView, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send, Bot, User, Mic, ChevronDown, CheckCheck, Sparkles, Flame, Clock, Leaf } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { api } from '../services/api';
import { chatWithChef } from '../services/geminiService';
import { ChatMessage, Ingredient } from '../types';

const SUGGESTIONS = [
  { id: '1', text: "What can I cook today?", icon: "🍳" },
  { id: '2', text: "Show expiring items", icon: "⚠️" },
  { id: '3', text: "Healthy snack ideas", icon: "🍏" },
  { id: '4', text: "High protein dinner", icon: "💪" },
];

export default function ChatScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [inventory, setInventory] = useState<Ingredient[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    api.inventory.get().then(setInventory);
    // Initial greeting if empty
    if (messages.length === 0) {
        setMessages([{
            id: 'init',
            role: 'model',
            text: "Hello Chef! I've analyzed your kitchen. What are we cooking today?",
            timestamp: Date.now()
        }]);
    }
  }, []);

  useEffect(() => {
    if (loading) {
        Animated.loop(
            Animated.sequence([
                Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.timing(fadeAnim, { toValue: 0.3, duration: 600, useNativeDriver: true })
            ])
        ).start();
    } else {
        fadeAnim.setValue(0);
    }
  }, [loading]);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    
    // Dismiss keyboard if using a chip
    if (textOverride) Keyboard.dismiss();
    
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await chatWithChef(history, userMsg.text, inventory);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "I'm having trouble thinking right now. Try again?",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'model',
        text: "Sorry, I couldn't connect to the kitchen brain. Please check your connection.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const renderItem = ({ item, index }: { item: ChatMessage, index: number }) => {
    const isUser = item.role === 'user';
    const isLast = index === messages.length - 1;
    
    return (
      <View className={`mb-4 flex-row ${isUser ? 'justify-end' : 'justify-start'} px-4`}>
        {!isUser && (
          <View className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 items-center justify-center mr-2 self-end shadow-sm">
             <Bot size={18} color="#059669" />
          </View>
        )}
        
        <View className={`max-w-[80%] shadow-sm ${
            isUser 
            ? 'bg-emerald-600 rounded-2xl rounded-tr-sm' 
            : 'bg-white border border-slate-100 rounded-2xl rounded-tl-sm'
        }`}>
            <View className="px-4 py-3">
                <Text className={`text-[15px] leading-6 ${isUser ? 'text-white' : 'text-slate-800'}`}>
                    {item.text}
                </Text>
            </View>
            <View className={`px-4 pb-2 flex-row items-center gap-1 ${isUser ? 'justify-end opacity-80' : 'justify-start opacity-50'}`}>
                <Text className={`text-[10px] font-medium ${isUser ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {formatTime(item.timestamp)}
                </Text>
                {isUser && (
                    <CheckCheck size={12} color="#ecfdf5" />
                )}
            </View>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-slate-100">
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-white">
        {/* Header */}
        <View className="px-4 py-3 flex-row items-center justify-between border-b border-slate-100 bg-white z-20 shadow-sm">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-slate-50 items-center justify-center active:bg-slate-100"
          >
            <ChevronDown size={24} color="#64748b" />
          </TouchableOpacity>
          
          <View className="items-center">
            <Text className="font-extrabold text-slate-900 text-lg tracking-tight">Chef Assistant</Text>
            <View className="flex-row items-center gap-1.5">
              <View className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <Text className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Online</Text>
            </View>
          </View>
          
          <TouchableOpacity className="w-10 h-10 rounded-full items-center justify-center">
             <View className="w-8 h-8 bg-emerald-50 rounded-full items-center justify-center border border-emerald-100">
                <Bot size={18} color="#10b981" />
             </View>
          </TouchableOpacity>
        </View>

        {/* Chat Area */}
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : undefined} 
          className="flex-1 bg-slate-50"
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingTop: 20, paddingBottom: 20 }}
            className="flex-1"
            ListHeaderComponent={
                <View className="items-center py-4 mb-4 opacity-50">
                    <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest">Today</Text>
                </View>
            }
            ListFooterComponent={
              loading ? (
                <View className="flex-row items-center ml-4 mb-4">
                   <View className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 items-center justify-center mr-2 shadow-sm">
                        <Bot size={16} color="#059669" />
                   </View>
                   <View className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-100 flex-row items-center gap-1.5 shadow-sm">
                        <Animated.View style={{ opacity: fadeAnim }} className="w-2 h-2 rounded-full bg-emerald-400" />
                        <Animated.View style={{ opacity: fadeAnim }} className="w-2 h-2 rounded-full bg-emerald-500" />
                        <Animated.View style={{ opacity: fadeAnim }} className="w-2 h-2 rounded-full bg-emerald-600" />
                   </View>
                </View>
              ) : <View className="h-4" />
            }
          />

          {/* Quick Suggestions & Input */}
          <SafeAreaView edges={['bottom']} className="bg-white border-t border-slate-100 shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)]">
            {/* Suggestion Chips */}
            {!loading && (
                <View className="py-3 pl-4">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 pr-4">
                        {SUGGESTIONS.map(chip => (
                            <TouchableOpacity 
                                key={chip.id}
                                onPress={() => handleSend(chip.text)}
                                className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-full flex-row items-center mr-2 active:bg-emerald-50 active:border-emerald-200"
                            >
                                <Text className="mr-1.5">{chip.icon}</Text>
                                <Text className="text-xs font-bold text-slate-700">{chip.text}</Text>
                            </TouchableOpacity>
                        ))}
                        <View className="w-6" />
                    </ScrollView>
                </View>
            )}

            <View className="px-4 pb-3 pt-1">
                <View className="flex-row items-end gap-3">
                    <View className="flex-1 bg-slate-100 rounded-[1.5rem] px-4 py-1 min-h-[52px] flex-row items-center border border-transparent focus:border-emerald-500 focus:bg-white transition-all">
                        <TextInput
                            className="flex-1 text-slate-800 text-base max-h-32 pt-3 pb-3 font-medium"
                            placeholder="Ask Chef anything..."
                            placeholderTextColor="#94a3b8"
                            multiline
                            value={input}
                            onChangeText={setInput}
                        />
                    </View>
                    
                    <TouchableOpacity 
                        onPress={() => handleSend()}
                        disabled={!input.trim() || loading}
                        className={`w-12 h-12 rounded-full items-center justify-center shadow-md transition-transform active:scale-95 ${!input.trim() || loading ? 'bg-slate-200' : 'bg-emerald-600 shadow-emerald-200'}`}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" size="small" />
                        ) : (
                            <Send size={20} color={!input.trim() ? "#94a3b8" : "white"} style={{ marginLeft: 2 }} />
                        )}
                    </TouchableOpacity>
                </View>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}