import { NavigationContainer } from "@react-navigation/native"
import { navigationRef } from "../utils/NavigationUtils";
import AppStack from "./AppStack";

const Navigation = () => {

    return (

        <NavigationContainer ref={navigationRef}>
            <AppStack />
        </NavigationContainer>
    )
}
export default Navigation;