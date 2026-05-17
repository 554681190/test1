package com.example.demo.repository;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.demo.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 用户Mapper接口
 * 继承BaseMapper获得基础CRUD能力
 */
@Mapper
public interface UserMapper extends BaseMapper<User> {
    
    /**
     * 根据用户名查询用户（XML实现）
     * @param username 用户名
     * @return 用户对象
     */
    User findByUsername(@Param("username") String username);
    
    /**
     * 按创建时间范围查询用户（XML实现）
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 用户列表
     */
    List<User> findUsersByDateRange(@Param("startDate") java.util.Date startDate, 
                                     @Param("endDate") java.util.Date endDate);
    
    /**
     * 模糊搜索用户名（XML实现）
     * @param keyword 搜索关键字
     * @return 用户列表
     */
    List<User> searchUsersByUsername(@Param("keyword") String keyword);
}
