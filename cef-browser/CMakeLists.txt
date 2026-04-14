cmake_minimum_required(VERSION 3.21)
project(luna_space_cef)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# CEF Configuration
set(CEF_ROOT "C:/TeraBoxDownload/chro/cef_binary_145.0.28+g51162e8+chromium-145.0.7632.160_windows64" CACHE PATH "Path to CEF binary distribution")
set(CMAKE_MODULE_PATH ${CMAKE_MODULE_PATH} "${CEF_ROOT}/cmake")

# Find CEF
find_package(CEF REQUIRED)

# Add CEF configuration
add_subdirectory(${CEF_LIBCEF_DLL_WRAPPER_PATH} libcef_dll_wrapper)

# Source files
set(LUNA_SRCS
    src/main.cpp
    src/browser/browser_app.cpp
    src/browser/browser_app.h
    src/browser/browser_client.cpp
    src/browser/browser_client.h
    src/browser/browser_window.cpp
    src/browser/browser_window.h
    src/browser/tab_manager.cpp
    src/browser/tab_manager.h
)

# Executable
add_executable(${PROJECT_NAME} WIN32 ${LUNA_SRCS})

# Set properties
SET_EXECUTABLE_TARGET_PROPERTIES(${PROJECT_NAME})

# Link libraries
target_link_libraries(${PROJECT_NAME} 
    libcef_dll_wrapper 
    "${CEF_ROOT}/Release/libcef.lib"
    ${CEF_STANDARD_LIBS}
)

# Copy CEF binary and resource files
COPY_FILES("${PROJECT_NAME}" "${CEF_BINARY_FILES}" "${CEF_BINARY_DIR}" "$<TARGET_FILE_DIR:${PROJECT_NAME}>")
COPY_FILES("${PROJECT_NAME}" "${CEF_RESOURCE_FILES}" "${CEF_RESOURCE_DIR}" "$<TARGET_FILE_DIR:${PROJECT_NAME}>")

# Copy UI resources
add_custom_command(
    TARGET ${PROJECT_NAME} POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_directory
    "${CMAKE_CURRENT_SOURCE_DIR}/resources"
    "$<TARGET_FILE_DIR:${PROJECT_NAME}>/resources"
    COMMENT "Copying UI resources..."
)
