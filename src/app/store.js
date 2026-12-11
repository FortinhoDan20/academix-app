
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import cycleReducer from "../features/cycle/cycleSlice";
import sectionReducer from "../features/section/sectionSlice";
import optionReducer from "../features/option/optionSlice";
import classroomReducer from "../features/classroom/classroomSlice";
import feesReducer from "../features/fees/feesSlice";
import yearReducer from "../features/year/yearSlice";
import userReducer from "../features/user/userSlice";
import studentReducer from "../features/student/studentSlice";
import registerReducer from "../features/register/registerSlice";
import paymentReducer from "../features/payment/paymentSlice";
import classGroupReducer from "../features/classroom/classGroupSlice";
import uploadFileReducer from "../features/upload/UploadFileSlice";
import schoolReducer from "../features/school/schoolSlice";
import { injectStore } from "../features/api";

const store = configureStore({
  reducer: {
    auth: authReducer,
    cycle: cycleReducer,
    section: sectionReducer,
    option: optionReducer,
    classroom: classroomReducer,
    fees: feesReducer,
    year: yearReducer,
    user: userReducer,
    student: studentReducer,
    register: registerReducer,
    payment: paymentReducer,
    classGroup: classGroupReducer,
    uploadFile: uploadFileReducer,
    school: schoolReducer,  
  },
});

injectStore(store);

export default store;
