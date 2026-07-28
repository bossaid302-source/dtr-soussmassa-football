import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, PanResponder, Dimensions, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

const { width } = Dimensions.get('window');
const CANVAS_SIZE = width - 40;
const COLORS = ['#FF6B9D', '#7C5CFC', '#FFB347', '#4CAF50', '#2196F3', '#FF5722', '#9C27B0', '#000000', '#FFFFFF'];
const BRUSH_SIZES = [3, 6, 10, 15];

interface Point {
  x: number;
  y: number;
  color: string;
  size: number;
}

export default function ColoringScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { addDrawing } = useApp();

  const [selectedColor, setSelectedColor] = useState('#FF6B9D');
  const [brushSize, setBrushSize] = useState(6);
  const [points, setPoints] = useState<Point[]>([]);
  const [drawingName, setDrawingName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        const { locationX, locationY } = e.nativeEvent;
        setPoints(prev => [...prev, { x: locationX, y: locationY, color: selectedColor, size: brushSize }]);
      },
      onPanResponderMove: (e) => {
        const { locationX, locationY } = e.nativeEvent;
        setPoints(prev => [...prev, { x: locationX, y: locationY, color: selectedColor, size: brushSize }]);
      },
    })
  ).current;

  const handleClear = () => {
    Alert.alert('مسح', 'هل أنت متأكد من مسح الرسمة؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'مسح', style: 'destructive', onPress: () => setPoints([]) },
    ]);
  };

  const handleSave = () => {
    if (points.length === 0) {
      Alert.alert('تنبيه', 'ارسمي شيئاً أولاً!');
      return;
    }
    setShowSaveDialog(true);
  };

  const confirmSave = () => {
    const name = drawingName.trim() || `رسمة ${new Date().toLocaleTimeString('ar')}`;
    addDrawing({
      id: `drawing_${Date.now()}`,
      name,
      dataUrl: JSON.stringify(points),
      createdAt: new Date().toISOString(),
    });
    setShowSaveDialog(false);
    setDrawingName('');
    Alert.alert('تم الحفظ! 🎉', 'تم حفظ رسمتك بنجاح', [
      { text: 'حسناً', onPress: () => router.back() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.text }]}>→</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>🎨 لوحة الرسم</Text>
        <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
          <Text style={[styles.clearText, { color: '#F44336' }]}>🗑️</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.canvasContainer, { backgroundColor: '#FFFFFF', borderColor: colors.cardBorder }]}>
        <View
          style={styles.canvas}
          {...panResponder.panHandlers}
        >
          {points.map((point, index) => (
            <View
              key={index}
              style={{
                position: 'absolute',
                left: point.x - point.size / 2,
                top: point.y - point.size / 2,
                width: point.size,
                height: point.size,
                borderRadius: point.size / 2,
                backgroundColor: point.color,
              }}
            />
          ))}
          {points.length === 0 && (
            <Text style={styles.canvasPlaceholder}>ارسمي هنا! ✏️</Text>
          )}
        </View>
      </View>

      <Text style={[styles.toolLabel, { color: colors.text }]}>الألوان:</Text>
      <View style={styles.colorRow}>
        {COLORS.map(color => (
          <TouchableOpacity
            key={color}
            style={[
              styles.colorButton,
              { backgroundColor: color },
              selectedColor === color && styles.selectedColor,
              color === '#FFFFFF' && styles.whiteColor,
            ]}
            onPress={() => setSelectedColor(color)}
          />
        ))}
      </View>

      <Text style={[styles.toolLabel, { color: colors.text }]}>حجم الفرشاة:</Text>
      <View style={styles.brushRow}>
        {BRUSH_SIZES.map(size => (
          <TouchableOpacity
            key={size}
            style={[
              styles.brushButton,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
              brushSize === size && { borderColor: colors.primary, backgroundColor: `${colors.primary}20` },
            ]}
            onPress={() => setBrushSize(size)}
          >
            <View style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: selectedColor,
            }} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: colors.primary }]}
        onPress={handleSave}
      >
        <Text style={styles.saveButtonText}>💾 حفظ الرسمة</Text>
      </TouchableOpacity>

      {showSaveDialog && (
        <View style={styles.dialogOverlay}>
          <View style={[styles.dialog, { backgroundColor: colors.card }]}>
            <Text style={[styles.dialogTitle, { color: colors.text }]}>اسم الرسمة</Text>
            <TextInput
              style={[styles.dialogInput, { color: colors.text, borderColor: colors.cardBorder }]}
              placeholder="اختاري اسماً..."
              placeholderTextColor="#999"
              value={drawingName}
              onChangeText={setDrawingName}
            />
            <View style={styles.dialogButtons}>
              <TouchableOpacity
                style={[styles.dialogButton, { backgroundColor: colors.cardBorder }]}
                onPress={() => setShowSaveDialog(false)}
              >
                <Text style={[styles.dialogButtonText, { color: colors.text }]}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.dialogButton, { backgroundColor: colors.primary }]}
                onPress={confirmSave}
              >
                <Text style={[styles.dialogButtonText, { color: '#FFF' }]}>حفظ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 22,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 20,
  },
  canvasContainer: {
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    overflow: 'hidden',
  },
  canvas: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    backgroundColor: '#FFFFFF',
  },
  canvasPlaceholder: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -50 }, { translateY: -50 }],
    fontSize: 18,
    opacity: 0.3,
  },
  toolLabel: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 20,
    marginTop: 15,
    marginBottom: 8,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 10,
  },
  colorButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#333',
    transform: [{ scale: 1.2 }],
  },
  whiteColor: {
    borderWidth: 1,
    borderColor: '#DDD',
  },
  brushRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  brushButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    marginHorizontal: 20,
    marginTop: 18,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dialogOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialog: {
    width: '80%',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  dialogInput: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    textAlign: 'right',
    marginBottom: 15,
  },
  dialogButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  dialogButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  dialogButtonText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
});
