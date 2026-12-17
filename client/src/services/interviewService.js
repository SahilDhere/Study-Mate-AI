import axiosInstance from "../utils/axioInstance";
import { API_PATHS } from "../utils/apiPaths";

const startInterview = async (interviewData) => {
    const response = await axiosInstance.post(
        API_PATHS.INTERVIEW.START,
        interviewData
    );
    return response.data;
};

const getInterviewHistory = async () => {
    const response = await axiosInstance.get(
        API_PATHS.INTERVIEW.HISTORY
    );
    return response.data;
};

const getInterviewById = async (id) => {
    const response = await axiosInstance.get(
        API_PATHS.INTERVIEW.GET_BY_ID(id)
    );
    return response.data;
};

const submitInterviewAnswer = async (id, answerData) => {
    const response = await axiosInstance.post(
        API_PATHS.INTERVIEW.SUBMIT_ANSWER(id),
        answerData
    );
    return response.data;
};

const finishInterview = async (id) => {
    const response = await axiosInstance.post(
        API_PATHS.INTERVIEW.FINISH(id)
    );
    return response.data;
};

const deleteInterview = async (id) => {
    const response = await axiosInstance.delete(
        API_PATHS.INTERVIEW.DELETE(id)
    );
    return response.data;
};

const interviewService = {
    startInterview,
    getInterviewHistory,
    getInterviewById,
    submitInterviewAnswer,
    finishInterview,
    deleteInterview,
};

export default interviewService;