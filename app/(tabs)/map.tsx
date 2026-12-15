import { useCallback, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { ChevronLeft, ChevronRight, Crosshair, Minus, Plus, RotateCcw, Search } from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppLayout, APP_MAX_WIDTH } from '../../lib/theme/layout';
import { PageHeader } from '../../components/PageHeader';
import { GlobeArtwork } from '../../components/GlobeArtwork';
import { IconButton } from '../../components/IconButton';
import { Button } from '../../components/Button';
import { Sheet } from '../../components/Sheet';
import { GlobeSurface } from '../../features/map/GlobeSurface';
import { useGlobeView } from '../../features/map/useGlobeView';
import { DEFAULT_GLOBE, MAX_ZOOM, MIN_ZOOM } from '../../features/map/globeGeometry';
import { useDeviceLocation } from '../../features/map/useDeviceLocation';
import type { DevicePosition } from '../../features/map/deviceLocation';
import { PlaceSearchSheet } from '../../features/map/PlaceSearchSheet';
import { colors, typography } from '../../lib/theme/tokens';

export default function MapScreen() {
  const focused = useIsFocused();
  return focused ? <MapContent /> : null;
}

function MapContent() {
  const { width, height } = useWindowDimensions();
  const { compact, navHeight } = useAppLayout();
  const [bounds, setBounds] = useState({ width: Math.min(width, APP_MAX_WIDTH), height });
  const insets = useSafeAreaInsets();
  const { view, getView, dragTo, animateTo, stop } = useGlobeView();
  const [searching, setSearching] = useState(false);
  const onLocated = useCallback((position: DevicePosition) => animateTo({ longitude: position.longitude, latitude: position.latitude, zoom: 1.7 }), [animateTo]);
  const location = useDeviceLocation(onLocated);
  const size = Math.max(bounds.width, bounds.height);
  const bottom = Math.max(insets.bottom, 16) + navHeight + 12;
  return <View style={{ flex: 1, backgroundColor: '#07141E' }} onLayout={event => setBounds(event.nativeEvent.layout)}>
      <View style={{ position: 'absolute', inset: 0 }}>
        <GlobeSurface size={size} width={bounds.width} height={bounds.height} getView={getView} onChange={dragTo} onInteract={stop}>
          <GlobeArtwork size={size} longitude={view.longitude} latitude={view.latitude} zoom={view.zoom} location={location.position} />
        </GlobeSurface>
      </View>
      <SafeAreaView edges={['top', 'left', 'right']} pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0 }}><View style={{ paddingHorizontal: 20, paddingTop: 8, gap: 8 }}><PageHeader title="Map" /><Text style={[typography.metadata, { color: colors.text.muted }]}>Drag to rotate · scroll or pinch to zoom</Text>
        {location.position && <Text accessibilityLiveRegion="polite" style={[typography.metadata, { color: colors.text.primary }]}>Last located here{location.position.accuracy !== null ? ` · accuracy ±${Math.round(location.position.accuracy)} m` : ' · accuracy unavailable'}</Text>}
        {location.error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{location.error}</Text>}
      </View></SafeAreaView>
      <View style={{ position: 'absolute', right: 20, bottom: bottom + 76, borderRadius: 28, backgroundColor: colors.surface, padding: 4, flexDirection: compact ? 'row' : 'column', alignItems: 'center', gap: 4 }}>
          <IconButton label="Zoom in" disabled={view.zoom >= MAX_ZOOM} onPress={() => animateTo({ zoom: getView().zoom * 1.25 })}><Plus size={20} color={colors.text.primary} /></IconButton>
          {!compact && <Text accessibilityLabel={`Globe zoom ${Math.round(view.zoom * 100)} percent`} style={[typography.metadata, { color: colors.text.muted }]}>{Math.round(view.zoom * 100)}%</Text>}
          <IconButton label="Zoom out" disabled={view.zoom <= MIN_ZOOM} onPress={() => animateTo({ zoom: getView().zoom / 1.25 })}><Minus size={20} color={colors.text.primary} /></IconButton>
          <IconButton label="Locate me" disabled={location.busy} onPress={() => void location.locate()}>{location.busy ? <ActivityIndicator accessibilityLabel="Getting location" color={colors.text.muted} /> : <Crosshair size={20} color={colors.text.primary} />}</IconButton>
          <IconButton label="Reset globe" onPress={() => animateTo(DEFAULT_GLOBE)}><RotateCcw size={18} color={colors.text.muted} /></IconButton>
      </View>
      <View style={{ position: 'absolute', left: 20, bottom: bottom + 76, flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 28, padding: 4 }}><IconButton label="Rotate globe west" onPress={() => animateTo({ longitude: getView().longitude - 30 })}><ChevronLeft size={21} color={colors.text.primary} /></IconButton><IconButton label="Rotate globe east" onPress={() => animateTo({ longitude: getView().longitude + 30 })}><ChevronRight size={21} color={colors.text.primary} /></IconButton></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Search saved places" onPress={() => setSearching(true)} style={{ position: 'absolute', left: 16, right: 16, bottom, minHeight: 56, borderRadius: 30, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 }}><Search size={22} color={colors.text.muted} /><Text style={[typography.body, { color: colors.text.muted }]}>Search saved places…</Text></Pressable>
    {searching && <PlaceSearchSheet onClose={() => setSearching(false)} />}
    {location.consent && <Sheet title="Locate your device" onClose={() => { if (!location.busy) location.dismissConsent(); }}>
      <Text style={[typography.body, { color: colors.text.primary }]}>Allow Sahej to use your current location to center this globe?</Text>
      <Text style={[typography.body, { color: colors.text.muted }]}>Your position stays on this screen. It is not stored, shared, or used to assign locations to saved links. Your browser or device will also ask for location access.</Text>
      {location.error && <Text accessibilityRole="alert" style={[typography.body, { color: colors.error }]}>{location.error}</Text>}
      <Button label="Allow location" onPress={() => void location.locate(true)} disabled={location.busy} />
      <Button label="Not now" secondary onPress={() => void location.decline()} disabled={location.busy} />
    </Sheet>}
  </View>;
}
