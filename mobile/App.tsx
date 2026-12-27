import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

type SystemStatus = 'ONLINE' | 'LISTENING' | 'THINKING' | 'SPEAKING';
type Message = {
  id: number;
  from: 'JARVIS' | 'YOU';
  text: string;
};

const systemStatuses: SystemStatus[] = [
  'ONLINE',
  'LISTENING',
  'THINKING',
  'SPEAKING',
];

const navigationItems = [
  { label: 'Chat', icon: '▤' },
  { label: 'Voice', icon: '◉' },
  { label: 'Memory', icon: '◈' },
  { label: 'Settings', icon: '⚙' },
];

export default function App() {
  const { width, height } = useWindowDimensions();
  const isCompact = width < 380;
  const isWide = width >= 600;
  const [activeTab, setActiveTab] = useState('Voice');
  const [status, setStatus] = useState<SystemStatus>('ONLINE');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      from: 'JARVIS',
      text: 'Good to see you. All systems are standing by.',
    },
  ]);
  const pulse = useRef(new Animated.Value(0)).current;
  const outerRotation = useRef(new Animated.Value(0)).current;
  const innerRotation = useRef(new Animated.Value(0)).current;
  const responseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const coreSize = Math.round(
    Math.min(width * (isCompact ? 0.58 : 0.52), height * 0.28, 248),
  );
  const horizontalPadding = isCompact ? 14 : isWide ? 32 : 22;

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ]),
    );
    const outerAnimation = Animated.loop(
      Animated.timing(outerRotation, {
        toValue: 1,
        duration: 26000,
        useNativeDriver: true,
      }),
    );
    const innerAnimation = Animated.loop(
      Animated.timing(innerRotation, {
        toValue: 1,
        duration: 18000,
        useNativeDriver: true,
      }),
    );

    pulseAnimation.start();
    outerAnimation.start();
    innerAnimation.start();

    return () => {
      pulseAnimation.stop();
      outerAnimation.stop();
      innerAnimation.stop();
      if (responseTimer.current) clearTimeout(responseTimer.current);
    };
  }, [innerRotation, outerRotation, pulse]);

  const sendMessage = () => {
    const text = draft.trim();
    if (!text) return;

    setMessages((current) => [
      ...current,
      { id: Date.now(), from: 'YOU', text },
    ]);
    setDraft('');
    setStatus('THINKING');
    if (responseTimer.current) clearTimeout(responseTimer.current);
    responseTimer.current = setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          from: 'JARVIS',
          text: 'Frontend preview is ready. Connect an assistant service to enable responses.',
        },
      ]);
      setStatus('SPEAKING');
      responseTimer.current = setTimeout(() => setStatus('ONLINE'), 1500);
    }, 850);
  };

  const toggleListening = () => {
    if (status === 'LISTENING') {
      setStatus('ONLINE');
      return;
    }
    if (responseTimer.current) clearTimeout(responseTimer.current);
    setStatus('LISTENING');
  };

  const outerSpin = outerRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const innerSpin = innerRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });
  const glowScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.08],
  });
  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.12, 0.3],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={[styles.screen, isWide && styles.wideScreen]}>
        <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <View style={styles.brandMarkCore} />
            </View>
            <View>
              <Text style={styles.brand}>JARVIS</Text>
              <Text style={styles.brandCaption}>PERSONAL AI SYSTEM</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            onPress={() => setActiveTab('Settings')}
            style={styles.headerButton}
          >
            <Text style={styles.headerButtonText}>•••</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.mainScroll}
          contentContainerStyle={[
            styles.mainContent,
            { paddingHorizontal: horizontalPadding },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.statusPanel}>
            <View style={styles.statusHeading}>
              <View style={styles.onlineDot} />
              <Text style={styles.statusHeadingText}>SYSTEM STATUS</Text>
              <Text style={styles.statusLive}>LIVE</Text>
            </View>
            <View style={styles.statusList}>
              {systemStatuses.map((item) => {
                const active = item === status;
                return (
                  <View
                    key={item}
                    style={[
                      styles.statusItem,
                      isCompact && styles.statusItemCompact,
                      active && styles.statusItemActive,
                    ]}
                  >
                    <View
                      style={[
                        styles.statusItemDot,
                        active && styles.statusItemDotActive,
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusItemText,
                        isCompact && styles.statusItemTextCompact,
                        active && styles.statusItemTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.hero}>
            <Text style={styles.eyebrow}>AT YOUR COMMAND</Text>
            <Text style={styles.heroTitle}>
              How can I <Text style={styles.heroTitleAccent}>help?</Text>
            </Text>
            <View
              style={[styles.coreStage, { width: coreSize, height: coreSize }]}
              accessibilityLabel="Animated JARVIS AI core"
            >
              <Animated.View
                style={[
                  styles.coreGlow,
                  { opacity: glowOpacity, transform: [{ scale: glowScale }] },
                ]}
              />
              <Animated.View
                style={[
                  styles.coreRing,
                  styles.coreRingOuter,
                  { transform: [{ rotate: outerSpin }] },
                ]}
              >
                <View style={styles.ringMarkerTop} />
                <View style={styles.ringMarkerBottom} />
              </Animated.View>
              <Animated.View
                style={[
                  styles.coreRing,
                  styles.coreRingMiddle,
                  { transform: [{ rotate: innerSpin }] },
                ]}
              >
                <View style={styles.ringMarkerRight} />
              </Animated.View>
              <View style={[styles.coreRing, styles.coreRingInner]} />
              <Animated.View
                style={[
                  styles.coreOrb,
                  { transform: [{ scale: glowScale }] },
                ]}
              >
                <View style={styles.coreOrbShine} />
                <View style={styles.coreOrbInner} />
                <View style={styles.coreCenter} />
              </Animated.View>
              <View style={[styles.coreTick, styles.tickTop]} />
              <View style={[styles.coreTick, styles.tickBottom]} />
              <View style={[styles.coreTick, styles.tickLeft]} />
              <View style={[styles.coreTick, styles.tickRight]} />
            </View>
            <View style={styles.coreLabelRow}>
              <View style={styles.coreLabelRule} />
              <Text style={styles.coreLabel}>
                {status === 'ONLINE' ? 'READY TO ASSIST' : status}
              </Text>
              <View style={styles.coreLabelRule} />
            </View>
            <Text style={styles.coreHint}>Intelligence, at your service.</Text>
          </View>

          <View style={styles.conversation}>
            <View style={styles.conversationHeading}>
              <View>
                <Text style={styles.sectionTitle}>Conversation</Text>
                <Text style={styles.sectionCaption}>YOUR PRIVATE SESSION</Text>
              </View>
              <View style={styles.messageCount}>
                <Text style={styles.messageCountText}>
                  {String(messages.length).padStart(2, '0')}
                </Text>
              </View>
            </View>
            {messages.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.messageRow,
                  message.from === 'YOU' && styles.messageRowUser,
                ]}
              >
                {message.from === 'JARVIS' && (
                  <View style={styles.messageAvatar}>
                    <View style={styles.messageAvatarCore} />
                  </View>
                )}
                <View
                  style={[
                    styles.messageBubble,
                    message.from === 'YOU' && styles.messageBubbleUser,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageSender,
                      message.from === 'YOU' && styles.messageSenderUser,
                    ]}
                  >
                    {message.from}
                  </Text>
                  <Text style={styles.messageText}>{message.text}</Text>
                </View>
              </View>
            ))}
            {status === 'THINKING' && (
              <View style={styles.thinkingRow}>
                <View style={styles.messageAvatar}>
                  <View style={styles.messageAvatarCore} />
                </View>
                <Text style={styles.thinkingText}>JARVIS IS THINKING...</Text>
              </View>
            )}
          </View>
        </ScrollView>

        <View
          style={[
            styles.composer,
            { paddingHorizontal: isCompact ? 12 : 18 },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              status === 'LISTENING' ? 'Stop listening demo' : 'Start listening demo'
            }
            accessibilityState={{ selected: status === 'LISTENING' }}
            onPress={toggleListening}
            style={({ pressed }) => [
              styles.micButton,
              status === 'LISTENING' && styles.micButtonActive,
              pressed && styles.buttonPressed,
            ]}
          >
            <View style={styles.microphone}>
              <View style={styles.micCapsule} />
              <View style={styles.micArc} />
              <View style={styles.micStem} />
              <View style={styles.micBase} />
            </View>
          </Pressable>
          <TextInput
            accessibilityLabel="Message JARVIS"
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={sendMessage}
            placeholder="Message JARVIS..."
            placeholderTextColor="#687D93"
            returnKeyType="send"
            blurOnSubmit={false}
            style={styles.input}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            disabled={!draft.trim()}
            onPress={sendMessage}
            style={({ pressed }) => [
              styles.sendButton,
              !draft.trim() && styles.sendButtonDisabled,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.sendButtonText}>↑</Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.navigation,
            {
              paddingHorizontal: isCompact ? 2 : 8,
              paddingBottom: isCompact ? 6 : 8,
            },
          ]}
        >
          {navigationItems.map((item) => {
            const selected = activeTab === item.label;
            return (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setActiveTab(item.label)}
                style={[styles.navItem, isCompact && styles.navItemCompact]}
              >
                <Text style={[styles.navIcon, selected && styles.navIconActive]}>
                  {item.icon}
                </Text>
                <Text
                  style={[styles.navLabel, selected && styles.navLabelActive]}
                >
                  {item.label}
                </Text>
                {selected && <View style={styles.navIndicator} />}
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#050A13',
  },
  screen: {
    flex: 1,
    backgroundColor: '#050A13',
  },
  wideScreen: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  header: {
    minHeight: 72,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#132235',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#27D9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  brandMarkCore: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#56E5FF',
    shadowColor: '#31D7FF',
    shadowOpacity: 0.9,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 0 },
  },
  brand: {
    color: '#F3FAFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 4.5,
  },
  brandCaption: {
    color: '#647991',
    fontSize: 8,
    letterSpacing: 1.6,
    marginTop: 3,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1C3045',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonText: {
    color: '#91A8BD',
    fontSize: 16,
    letterSpacing: 2,
    marginTop: -7,
  },
  mainScroll: {
    flex: 1,
  },
  mainContent: {
    paddingHorizontal: 22,
    paddingTop: 17,
    paddingBottom: 22,
  },
  statusPanel: {
    backgroundColor: '#091321',
    borderWidth: 1,
    borderColor: '#172B40',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingTop: 11,
    paddingBottom: 10,
  },
  statusHeading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#50E8C2',
    marginRight: 7,
  },
  statusHeadingText: {
    color: '#8195A9',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
  },
  statusLive: {
    color: '#4BE3BB',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginLeft: 'auto',
  },
  statusList: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 5,
  },
  statusItem: {
    flex: 1,
    minHeight: 28,
    borderRadius: 7,
    backgroundColor: '#0C1A29',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 3,
  },
  statusItemCompact: {
    minHeight: 30,
  },
  statusItemActive: {
    backgroundColor: '#0D2A3A',
    borderWidth: 1,
    borderColor: '#17617A',
  },
  statusItemDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#334A5E',
  },
  statusItemDotActive: {
    backgroundColor: '#4DE0FF',
  },
  statusItemText: {
    color: '#657A90',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.45,
  },
  statusItemTextCompact: {
    fontSize: 7,
    letterSpacing: 0,
  },
  statusItemTextActive: {
    color: '#B6F3FF',
  },
  hero: {
    alignItems: 'center',
    marginTop: 25,
  },
  eyebrow: {
    color: '#71879D',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 2.7,
  },
  heroTitle: {
    color: '#F2F7FC',
    fontSize: 25,
    fontWeight: '300',
    marginTop: 7,
  },
  heroTitleAccent: {
    color: '#42D9FF',
    fontWeight: '600',
  },
  coreStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 9,
  },
  coreGlow: {
    position: 'absolute',
    width: '80%',
    height: '80%',
    borderRadius: 999,
    backgroundColor: '#087BAA',
  },
  coreRing: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreRingOuter: {
    width: '100%',
    height: '100%',
    borderColor: '#1B5E7D',
    borderStyle: 'dashed',
    opacity: 0.78,
  },
  coreRingMiddle: {
    width: '82%',
    height: '82%',
    borderColor: '#2385A8',
    borderStyle: 'dashed',
    opacity: 0.75,
  },
  coreRingInner: {
    width: '66%',
    height: '66%',
    borderColor: '#39C8ED',
    opacity: 0.48,
  },
  ringMarkerTop: {
    position: 'absolute',
    top: -3,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#8AECFF',
  },
  ringMarkerBottom: {
    position: 'absolute',
    bottom: -3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#389FC8',
  },
  ringMarkerRight: {
    position: 'absolute',
    right: -3,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#62E3FF',
  },
  coreOrb: {
    width: '51%',
    height: '51%',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#73E8FF',
    backgroundColor: '#0B2B45',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#17BFFF',
    shadowOpacity: 0.65,
    shadowRadius: 27,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  coreOrbShine: {
    position: 'absolute',
    top: '8%',
    width: '78%',
    height: '47%',
    borderRadius: 999,
    backgroundColor: '#155078',
    opacity: 0.56,
  },
  coreOrbInner: {
    position: 'absolute',
    width: '66%',
    height: '66%',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#287EA3',
    backgroundColor: '#0A2036',
  },
  coreCenter: {
    width: '19%',
    height: '19%',
    borderRadius: 999,
    backgroundColor: '#B3F5FF',
    shadowColor: '#67E8FF',
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  coreTick: {
    position: 'absolute',
    backgroundColor: '#68E2FF',
    borderRadius: 2,
    opacity: 0.85,
  },
  tickTop: {
    top: -1,
    width: 2,
    height: 10,
  },
  tickBottom: {
    bottom: -1,
    width: 2,
    height: 10,
  },
  tickLeft: {
    left: -1,
    width: 10,
    height: 2,
  },
  tickRight: {
    right: -1,
    width: 10,
    height: 2,
  },
  coreLabelRow: {
    width: '72%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 1,
  },
  coreLabelRule: {
    flex: 1,
    height: 1,
    backgroundColor: '#1A364B',
  },
  coreLabel: {
    color: '#A8D9E7',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
  },
  coreHint: {
    color: '#647990',
    fontSize: 11,
    marginTop: 6,
  },
  conversation: {
    marginTop: 24,
  },
  conversationHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: '#E8F1F8',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  sectionCaption: {
    color: '#647A91',
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  messageCount: {
    width: 31,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#0B1826',
    borderWidth: 1,
    borderColor: '#1A2E42',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageCountText: {
    color: '#7E9AB1',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 10,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#247D9B',
    backgroundColor: '#0C2638',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 2,
  },
  messageAvatarCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#55DFFF',
  },
  messageBubble: {
    maxWidth: '84%',
    backgroundColor: '#0B1725',
    borderWidth: 1,
    borderColor: '#182B3E',
    borderRadius: 13,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  messageBubbleUser: {
    backgroundColor: '#0D2639',
    borderColor: '#17435B',
    borderBottomLeftRadius: 13,
    borderBottomRightRadius: 4,
  },
  messageSender: {
    color: '#55DFFF',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.3,
    marginBottom: 4,
  },
  messageSenderUser: {
    color: '#7EA8FF',
    textAlign: 'right',
  },
  messageText: {
    color: '#C4D0DC',
    fontSize: 12,
    lineHeight: 18,
  },
  thinkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  thinkingText: {
    color: '#6E9BAF',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
  composer: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: '#172638',
    backgroundColor: '#070E18',
    gap: 10,
  },
  micButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#1F6882',
    backgroundColor: '#0B2030',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonActive: {
    borderColor: '#60E4FF',
    backgroundColor: '#0D3B4D',
  },
  buttonPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.96 }],
  },
  microphone: {
    width: 20,
    height: 26,
    alignItems: 'center',
  },
  micCapsule: {
    width: 7,
    height: 14,
    borderRadius: 4,
    backgroundColor: '#75E8FF',
  },
  micArc: {
    position: 'absolute',
    top: 6,
    width: 17,
    height: 14,
    borderWidth: 1.5,
    borderTopColor: 'transparent',
    borderColor: '#75E8FF',
    borderRadius: 10,
  },
  micStem: {
    position: 'absolute',
    top: 17,
    width: 2,
    height: 5,
    backgroundColor: '#75E8FF',
  },
  micBase: {
    position: 'absolute',
    bottom: 1,
    width: 11,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#75E8FF',
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#1B2D40',
    borderRadius: 13,
    backgroundColor: '#0A1421',
    color: '#E6F2FB',
    fontSize: 13,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#24BFE9',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#24BFE9',
    shadowOpacity: 0.28,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  sendButtonDisabled: {
    backgroundColor: '#163044',
    shadowOpacity: 0,
  },
  sendButtonText: {
    color: '#F2FCFF',
    fontSize: 23,
    fontWeight: '500',
    lineHeight: 27,
    marginTop: -3,
  },
  navigation: {
    minHeight: 70,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#142132',
    backgroundColor: '#070E19',
    paddingHorizontal: 8,
  },
  navItem: {
    minWidth: 65,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  navItemCompact: {
    minWidth: 58,
  },
  navIcon: {
    color: '#62758A',
    fontSize: 16,
    lineHeight: 20,
  },
  navIconActive: {
    color: '#43D8FF',
  },
  navLabel: {
    color: '#65788B',
    fontSize: 9,
    letterSpacing: 0.4,
  },
  navLabelActive: {
    color: '#B7EFFF',
  },
  navIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 15,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#37D5FF',
  },
});
