# JDK 21 升级指南

## ✅ 升级完成

项目已成功从 **JDK 11 + Spring Boot 2.7.5** 升级到 **JDK 21 + Spring Boot 3.2.0**！

## 📋 主要变更

### 1. pom.xml 依赖更新

#### Java 版本
```xml
<!-- 之前 -->
<java.version>11</java.version>

<!-- 现在 -->
<java.version>21</java.version>
```

#### Spring Boot 版本
```xml
<!-- 之前 -->
<version>2.7.5</version>

<!-- 现在 -->
<version>3.2.0</version>
```

#### MyBatis-Plus 版本
```xml
<!-- 之前 -->
<dependency>
    <groupId>com.baomidou</groupId>
    <artifactId>mybatis-plus-boot-starter</artifactId>
    <version>3.5.3.1</version>
</dependency>

<!-- 现在 -->
<dependency>
    <groupId>com.baomidou</groupId>
    <artifactId>mybatis-plus-spring-boot3-starter</artifactId>
    <version>3.5.5</version>
</dependency>
```

**注意：** Spring Boot 3 需要使用 `mybatis-plus-spring-boot3-starter`

#### Lombok 版本
```xml
<!-- 之前 -->
<version>1.18.30</version>

<!-- 现在 -->
<version>1.18.34</version>
```

### 2. Spring Security 配置更新

Spring Boot 3 使用 Spring Security 6，配置方式有重大变化：

#### 主要变更：

**1. 废弃 WebSecurityConfigurerAdapter**
```java
// 之前
public class SecurityConfig extends WebSecurityConfigurerAdapter {
    @Override
    protected void configure(HttpSecurity http) throws Exception {
        // 配置
    }
}

// 现在
public class SecurityConfig {
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // 配置
        return http.build();
    }
}
```

**2. API 方法名称变化**
```java
// 之前
.authorizeRequests()
    .antMatchers("/api/**").permitAll()

// 现在
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/**").permitAll()
)
```

**3. Lambda 风格配置**
```java
// 之前
.csrf().disable()
.httpBasic().disable()

// 现在
.csrf(csrf -> csrf.disable())
.httpBasic(basic -> basic.disable())
```

### 3. Jakarta EE 替代 Java EE

Spring Boot 3 使用 Jakarta EE 9+，包名变化：

| Java EE (Spring Boot 2) | Jakarta EE (Spring Boot 3) |
|------------------------|---------------------------|
| javax.servlet          | jakarta.servlet           |
| javax.persistence      | jakarta.persistence       |
| javax.validation       | jakarta.validation        |
| javax.annotation       | jakarta.annotation        |

**注意：** 本项目使用 MyBatis-Plus，不依赖 JPA，所以不受影响。

## 🔧 后续步骤

### 1. 安装 JDK 21

如果还没有安装 JDK 21：

**Windows:**
```bash
# 下载并安装 JDK 21
# https://adoptium.net/temurin/releases/?version=21
```

**macOS:**
```bash
brew install openjdk@21
```

**Linux:**
```bash
sudo apt install openjdk-21-jdk
```

### 2. 配置 IDE 使用 JDK 21

**IntelliJ IDEA:**
1. File → Project Structure → Project
2. SDK: 选择 JDK 21
3. Language level: 21
4. File → Settings → Build, Execution, Deployment → Compiler → Java Compiler
5. 设置 Target bytecode version: 21

**Eclipse:**
1. Window → Preferences → Java → Installed JREs
2. 添加 JDK 21
3. 项目右键 → Properties → Java Build Path
4. 选择 JDK 21

### 3. 重新加载 Maven 依赖

```bash
# 清理并重新构建
mvn clean install

# 或者在 IDE 中
# 右键 pom.xml → Reload Project
```

### 4. 验证升级

```bash
# 检查 Java 版本
java -version
# 应该显示: openjdk version "21.x.x"

# 运行应用
mvn spring-boot:run

# 访问应用
# http://localhost:8080
```

## ⚠️ 重要注意事项

### 1. 数据库驱动兼容性

MySQL Connector/J 需要 8.0+ 版本以支持 JDK 21。

检查 pom.xml 中的版本（Spring Boot 3.2.0 默认使用 8.0.33，已兼容）。

### 2. 第三方库兼容性

确保所有第三方库都支持 Spring Boot 3 和 JDK 21：

| 库 | 最低兼容版本 |
|---|------------|
| MyBatis-Plus | 3.5.5 (spring-boot3-starter) |
| Lombok | 1.18.30+ |
| MySQL Connector | 8.0.33+ |

### 3. 代码变更

如果您的项目中有以下代码，需要修改：

**Servlet API:**
```java
// 之前
import javax.servlet.http.HttpServletRequest;

// 现在
import jakarta.servlet.http.HttpServletRequest;
```

**JPA/Hibernate:**
```java
// 之前
import javax.persistence.Entity;

// 现在
import jakarta.persistence.Entity;
```

**Validation:**
```java
// 之前
import javax.validation.constraints.NotNull;

// 现在
import jakarta.validation.constraints.NotNull;
```

### 4. 配置文件变化

**application.properties/yml 可能需要调整：**

Spring Boot 3 废弃了一些配置项，如果有警告，请参考官方迁移指南。

## 🎯 JDK 21 新特性

升级后可以使用以下新特性：

### 1. 虚拟线程（Virtual Threads）
```java
// 轻量级线程，适合高并发场景
Thread.startVirtualThread(() -> {
    System.out.println("Running in virtual thread");
});
```

### 2. 模式匹配（Pattern Matching）
```java
// switch 表达式增强
String result = switch (obj) {
    case String s -> "String: " + s;
    case Integer i -> "Integer: " + i;
    default -> "Unknown";
};
```

### 3. 记录类（Records）
```java
// 简洁的数据载体
public record UserDTO(Long id, String username, String email) {}
```

### 4. Sealed Classes
```java
// 密封类，限制继承
public sealed class Shape permits Circle, Rectangle, Triangle {
    // ...
}
```

## 📊 性能提升

JDK 21 带来的性能改进：

- ✅ **G1 GC 优化** - 更好的垃圾回收性能
- ✅ **虚拟线程** - 更高的并发吞吐量
- ✅ **编译优化** - 更快的启动速度
- ✅ **内存管理** - 更低的内存占用

## 🔍 常见问题

### Q1: 编译错误 "package javax.servlet does not exist"

**解决方案：**
将所有 `javax.*` 导入改为 `jakarta.*`

### Q2: Spring Security 配置不生效

**解决方案：**
使用新的 `SecurityFilterChain` Bean 方式配置

### Q3: MyBatis-Plus 报错

**解决方案：**
确保使用 `mybatis-plus-spring-boot3-starter` 而不是 `mybatis-plus-boot-starter`

### Q4: Lombok 注解不生效

**解决方案：**
- 确保 Lombok 版本 >= 1.18.30
- IDE 需要安装 Lombok 插件
- 启用注解处理：File → Settings → Compiler → Annotation Processors

## 📚 参考资源

- [Spring Boot 3 迁移指南](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide)
- [JDK 21 新特性](https://openjdk.org/projects/jdk/21/)
- [MyBatis-Plus Spring Boot 3 支持](https://baomidou.com/pages/ba54d2/)
- [Jakarta EE 规范](https://jakarta.ee/specifications/)

## ✨ 总结

升级完成后，您将获得：
- ✅ 最新的 LTS Java 版本支持
- ✅ Spring Boot 3 的新特性
- ✅ 更好的性能和安全性
- ✅ 长期支持（LTS）
- ✅ 现代化的开发体验

**建议：** 在升级后充分测试所有功能，确保没有兼容性问题。

---

**升级日期：** 2024
**JDK 版本：** 21
**Spring Boot 版本：** 3.2.0
