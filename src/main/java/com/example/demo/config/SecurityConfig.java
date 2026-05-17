package com.example.demo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Spring Security配置类
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    /**
     * 配置Spring Security的HTTP安全策略
     * 
     * 该方法定义了应用程序的安全访问规则，包括CSRF保护、请求授权和认证方式。
     * 当前配置为开发测试环境优化，禁用了多项安全特性以简化API测试流程。
     * 
     * @param http HttpSecurity对象，用于配置Web安全策略
     * @return SecurityFilterChain 安全过滤链
     * @throws Exception 配置过程中可能抛出的异常
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        /*
         * 安全策略配置：
         * 1. 禁用CSRF保护 - 便于API测试工具调用
         * 2. 配置请求授权规则 - 允许所有请求访问
         * 3. 禁用HTTP基本认证 - 使用自定义登录机制
         */
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/**").permitAll()
                .anyRequest().permitAll()
            )
            .httpBasic(basic -> basic.disable());
        
        return http.build();
    }

    /**
     * 密码编码器
     * 使用BCrypt算法进行密码加密
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
