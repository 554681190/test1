package com.example.demo.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.example.demo.entity.User;
import com.example.demo.repository.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Calendar;
import java.util.Date;
import java.util.List;

/**
 * 登录控制器
 */
@RestController
@RequestMapping("/api")
public class LoginController {

    @Autowired
    private UserMapper userMapper;


    /**
     * 用户登录
     */
    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestParam String username, @RequestParam String password) {
        // 使用XML配置的自定义查询
        User user = userMapper.findByUsername(username);

        if (user != null && user.getPasswordHash().equals(password)) {
            return ResponseEntity.ok("Login successful");
        } else {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
    }

    /**
     * 用户登出
     */
    @PostMapping("/logout")
    public ResponseEntity<String> logout() {
        return ResponseEntity.ok("Logout successful");
    }

    /**
     * 测试接口
     */
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("test");
    }

    /**
     * 示例：使用MyBatis-Plus内置方法查询所有用户
     */
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        // selectList是BaseMapper提供的方法，null表示无条件查询
        List<User> users = userMapper.selectList(null);
        return ResponseEntity.ok(users);
    }

    /**
     * 示例：使用QueryWrapper条件查询
     */
    @GetMapping("/users/query")
    public ResponseEntity<List<User>> queryUsers(@RequestParam(required = false) String username) {
        QueryWrapper<User> wrapper = new QueryWrapper<>();
        if (username != null && !username.isEmpty()) {
            wrapper.like("username", username);
        }
        wrapper.orderByDesc("created_at");
        
        List<User> users = userMapper.selectList(wrapper);
        return ResponseEntity.ok(users);
    }

    /**
     * 示例：按日期范围查询用户（XML实现）
     */
    @GetMapping("/users/date-range")
    public ResponseEntity<List<User>> getUsersByDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        try {
            Date start = new Date(Long.parseLong(startDate));
            Date end = new Date(Long.parseLong(endDate));
            List<User> users = userMapper.findUsersByDateRange(start, end);
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * 示例：模糊搜索用户（XML实现）
     */
    @GetMapping("/users/search")
    public ResponseEntity<List<User>> searchUsers(@RequestParam String keyword) {
        List<User> users = userMapper.searchUsersByUsername(keyword);
        return ResponseEntity.ok(users);
    }

    /**
     * 示例：根据ID查询用户（BaseMapper提供）
     */
    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        User user = userMapper.selectById(id);
        if (user != null) {
            return ResponseEntity.ok(user);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * 示例：创建新用户（BaseMapper提供）
     */
    @PostMapping("/users")
    public ResponseEntity<User> createUser(@RequestBody User user) {
        user.setCreatedAt(new Date());
        user.setUpdatedAt(new Date());
        userMapper.insert(user);
        return ResponseEntity.ok(user);
    }

    /**
     * 示例：更新用户（BaseMapper提供）
     */
    @PutMapping("/users/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User user) {
        User existingUser = userMapper.selectById(id);
        if (existingUser != null) {
            user.setId(id);
            user.setUpdatedAt(new Date());
            userMapper.updateById(user);
            return ResponseEntity.ok(user);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * 示例：删除用户（BaseMapper提供）
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userMapper.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
