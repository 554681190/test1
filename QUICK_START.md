# MyBatis-Plus 快速开始指南

## 🚀 快速上手

### 1. 基本查询

```java
@Autowired
private UserMapper userMapper;

// 查询所有用户
List<User> users = userMapper.selectList(null);

// 根据ID查询
User user = userMapper.selectById(1L);

// 条件查询
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.eq("username", "admin");
User admin = userMapper.selectOne(wrapper);
```

### 2. 插入数据

```java
User user = new User();
user.setUsername("newuser");
user.setPasswordHash("password123");
user.setCreatedAt(new Date());
user.setUpdatedAt(new Date());

userMapper.insert(user);
// user.getId() 会自动回填生成的ID
```

### 3. 更新数据

```java
// 根据ID更新
User user = new User();
user.setId(1L);
user.setUsername("newname");
user.setUpdatedAt(new Date());

userMapper.updateById(user);
```

### 4. 删除数据

```java
// 根据ID删除
userMapper.deleteById(1L);

// 条件删除
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.eq("username", "test");
userMapper.delete(wrapper);
```

### 5. 分页查询

```java
// 第1页，每页10条
Page<User> page = new Page<>(1, 10);
userMapper.selectPage(page, null);

List<User> records = page.getRecords(); // 当前页数据
long total = page.getTotal();           // 总记录数
long pages = page.getPages();           // 总页数
```

## 🔍 条件构造器示例

### 等于查询
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.eq("username", "admin");
List<User> users = userMapper.selectList(wrapper);
```

### 模糊查询
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.like("username", "admin");  // LIKE '%admin%'
wrapper.likeLeft("username", "admin");  // LIKE '%admin'
wrapper.likeRight("username", "admin"); // LIKE 'admin%'
```

### 范围查询
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.between("created_at", startDate, endDate);
wrapper.gt("age", 18);    // 大于
wrapper.ge("age", 18);    // 大于等于
wrapper.lt("age", 60);    // 小于
wrapper.le("age", 60);    // 小于等于
```

### 排序
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.orderByDesc("created_at");  // 降序
wrapper.orderByAsc("username");     // 升序
```

### 组合条件
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.eq("status", 1)
       .like("username", keyword)
       .between("created_at", start, end)
       .orderByDesc("created_at");

List<User> users = userMapper.selectList(wrapper);
```

### IN查询
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.in("id", Arrays.asList(1, 2, 3));
List<User> users = userMapper.selectList(wrapper);
```

### NOT NULL查询
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.isNotNull("email");
List<User> users = userMapper.selectList(wrapper);
```

## 📝 XML自定义SQL

### 1. 在XML中定义SQL

`src/main/resources/mapper/UserMapper.xml`:

```xml
<mapper namespace="com.example.demo.repository.UserMapper">
    
    <!-- 复杂查询 -->
    <select id="findActiveUsers" resultType="com.example.demo.entity.User">
        SELECT * FROM users 
        WHERE status = 1 
        AND created_at >= #{date}
        ORDER BY created_at DESC
    </select>
    
    <!-- 带动态SQL的查询 -->
    <select id="searchUsers" resultType="com.example.demo.entity.User">
        SELECT * FROM users
        <where>
            <if test="username != null and username != ''">
                AND username LIKE CONCAT('%', #{username}, '%')
            </if>
            <if test="startDate != null">
                AND created_at &gt;= #{startDate}
            </if>
            <if test="endDate != null">
                AND created_at &lt;= #{endDate}
            </if>
        </where>
        ORDER BY created_at DESC
    </select>
    
</mapper>
```

### 2. 在Mapper接口中声明

```java
@Mapper
public interface UserMapper extends BaseMapper<User> {
    
    List<User> findActiveUsers(@Param("date") Date date);
    
    List<User> searchUsers(@Param("username") String username,
                           @Param("startDate") Date startDate,
                           @Param("endDate") Date endDate);
}
```

### 3. 在Service中使用

```java
@Service
public class UserService {
    
    @Autowired
    private UserMapper userMapper;
    
    public List<User> getActiveUsers() {
        Calendar cal = Calendar.getInstance();
        cal.add(Calendar.DAY_OF_MONTH, -30);
        return userMapper.findActiveUsers(cal.getTime());
    }
}
```

## 🎯 常用注解

### @TableName - 表名映射
```java
@TableName("users")
public class User {
    // ...
}
```

### @TableId - 主键配置
```java
@TableId(type = IdType.AUTO)  // 自增
private Long id;

@TableId(type = IdType.ASSIGN_ID)  // 雪花算法生成
private Long id;
```

### @TableField - 字段映射
```java
@TableField("user_name")  // 数据库字段名
private String username;

@TableField(exist = false)  // 非数据库字段
private String confirmPassword;
```

## 💡 实用技巧

### 1. 只查询指定字段
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.select("id", "username", "email");
List<User> users = userMapper.selectList(wrapper);
```

### 2. 排除某些字段
```java
// 更新时排除null字段
User user = new User();
user.setId(1L);
user.setUsername("newname");
// passwordHash为null，不会被更新

UpdateWrapper<User> wrapper = new UpdateWrapper<>();
wrapper.eq("id", 1L);
userMapper.update(user, wrapper);
```

### 3. 统计查询
```java
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.eq("status", 1);
long count = userMapper.selectCount(wrapper);
```

### 4. 批量操作
```java
// 批量插入
List<User> users = Arrays.asList(user1, user2, user3);
users.forEach(user -> userMapper.insert(user));

// 批量删除
List<Long> ids = Arrays.asList(1L, 2L, 3L);
userMapper.deleteBatchIds(ids);
```

### 5. 事务处理
```java
@Service
public class UserService {
    
    @Autowired
    private UserMapper userMapper;
    
    @Transactional
    public void createUser(User user) {
        userMapper.insert(user);
        // 其他操作...
        // 如果抛出异常，所有操作都会回滚
    }
}
```

## 🔧 常见问题

### Q1: 如何查看执行的SQL？
A: 已在 `application.properties` 中配置：
```properties
mybatis-plus.configuration.log-impl=org.apache.ibatis.logging.stdout.StdOutImpl
```

### Q2: 如何实现软删除？
A: 使用 `@TableLogic` 注解：
```java
@TableLogic
private Integer deleted;  // 0-未删除，1-已删除
```

### Q3: 如何自动填充创建时间/更新时间？
A: 实现 `MetaObjectHandler`：
```java
@Component
public class MyMetaObjectHandler implements MetaObjectHandler {
    @Override
    public void insertFill(MetaObject metaObject) {
        this.strictInsertFill(metaObject, "createdAt", Date.class, new Date());
        this.strictInsertFill(metaObject, "updatedAt", Date.class, new Date());
    }
    
    @Override
    public void updateFill(MetaObject metaObject) {
        this.strictUpdateFill(metaObject, "updatedAt", Date.class, new Date());
    }
}
```

### Q4: 如何处理多表联查？
A: 在XML中编写JOIN查询：
```xml
<select id="findUserWithOrders" resultMap="UserOrderMap">
    SELECT u.*, o.* 
    FROM users u
    LEFT JOIN orders o ON u.id = o.user_id
    WHERE u.id = #{userId}
</select>
```

## 📚 更多资源

- [MyBatis-Plus官方文档](https://baomidou.com/)
- [条件构造器详解](https://baomidou.com/pages/10c804/)
- [代码生成器](https://baomidou.com/pages/779a6e/)

---

**祝您使用愉快！** 🎉
