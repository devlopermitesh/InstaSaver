import {
  CommonActions,
  createNavigationContainerRef,
  StackActions,
} from '@react-navigation/native';
import { RootStackParamAppList } from '../navigation/AppStack';

export const navigationRef = createNavigationContainerRef<RootStackParamAppList>();

export function navigate<RouteName extends keyof RootStackParamAppList>(
  name: RouteName,
  params?: RootStackParamAppList[RouteName]
) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name as any, params as any);
  }
}

export function replace<RouteName extends keyof RootStackParamAppList>(
  name: RouteName,
  params?: RootStackParamAppList[RouteName]
) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.replace(name as string, params));
  }
}

export function resetAndNavigate(routeName: keyof RootStackParamAppList) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: routeName as string }],
      }),
    );
  }
}

export function goBack() {
  if (navigationRef.isReady()) {
    navigationRef.goBack();
  }
}

export function push<RouteName extends keyof RootStackParamAppList>(
  name: RouteName,
  params?: RootStackParamAppList[RouteName]
) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.push(name as string, params));
  }
}

export function prepareNavigation() {
  return navigationRef.isReady();
}